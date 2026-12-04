import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { WebSocket } from 'ws';
import type { ClientMsg, Fx, ServerMsg, Slot } from '../shared/protocol.ts';
import { checkDevPassword } from './dev.ts';
import { currentStep, Engine, newPlayer, newRoomState, type RoomState } from './game/engine.ts';
import { DEV_STEPS, jumpTo, solveCurrentStep } from './game/solver.ts';
import type { PersonalizationStore } from './personalization.ts';

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const ROOM_TTL_MS = 1000 * 60 * 60 * 24 * 45; // forget rooms untouched for 45 days

export function randomCode(len = 6) {
  const bytes = crypto.randomBytes(len);
  return Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join('');
}

interface Conn {
  ws: WebSocket;
  room: Room | null;
  slot: Slot | null;
}

export class Room {
  engine: Engine;
  sockets: Record<Slot, Set<Conn>> = { A: new Set(), B: new Set() };
  private timers = new Set<NodeJS.Timeout>();

  constructor(
    public state: RoomState,
    private mgr: RoomManager,
  ) {
    this.engine = new Engine(state, {
      fx: (fx) => this.fx(fx),
      later: (ms, fn) => {
        const t = setTimeout(() => {
          this.timers.delete(t);
          fn();
          this.changed();
        }, ms);
        this.timers.add(t);
      },
    });
  }

  connected(): Record<Slot, boolean> {
    return { A: this.sockets.A.size > 0, B: this.sockets.B.size > 0 };
  }

  send(slot: Slot, msg: ServerMsg) {
    const data = JSON.stringify(msg);
    for (const c of this.sockets[slot]) if (c.ws.readyState === 1) c.ws.send(data);
  }

  fx(fx: Fx) {
    for (const s of ['A', 'B'] as const) this.send(s, { t: 'fx', fx });
  }

  broadcast() {
    const pz = this.mgr.personalization.get();
    const conn = this.connected();
    for (const s of ['A', 'B'] as const) if (this.sockets[s].size) this.send(s, { t: 'state', view: this.engine.view(s, conn, pz) });
  }

  changed() {
    this.broadcast();
    this.mgr.scheduleSave();
  }

  dispose() {
    for (const t of this.timers) clearTimeout(t);
  }
}

export class RoomManager {
  rooms = new Map<string, Room>();
  private file: string;
  private saveTimer: NodeJS.Timeout | null = null;

  constructor(
    dataDir: string,
    public personalization: PersonalizationStore,
  ) {
    this.file = path.join(dataDir, 'rooms.json');
    this.load();
  }

  private load() {
    try {
      if (!fs.existsSync(this.file)) return;
      const raw = JSON.parse(fs.readFileSync(this.file, 'utf8')) as RoomState[];
      const cutoff = Date.now() - ROOM_TTL_MS;
      for (const st of raw) {
        if (st.updatedAt < cutoff) continue;
        const room = new Room(st, this);
        room.engine.revive();
        this.rooms.set(st.code, room);
      }
      console.log(`[rooms] restored ${this.rooms.size} room(s)`);
    } catch (e) {
      console.warn('[rooms] could not restore rooms:', e);
    }
  }

  scheduleSave() {
    if (this.saveTimer) return;
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      this.saveNow();
    }, 500);
  }

  saveNow() {
    const data = JSON.stringify([...this.rooms.values()].map((r) => r.state));
    const tmp = this.file + '.tmp';
    fs.writeFileSync(tmp, data);
    fs.renameSync(tmp, this.file);
  }

  create(): Room {
    let code = randomCode();
    while (this.rooms.has(code)) code = randomCode();
    const room = new Room(newRoomState(code), this);
    this.rooms.set(code, room);
    return room;
  }

  // ---------- connection handling ----------
  attach(ws: WebSocket) {
    const conn: Conn = { ws, room: null, slot: null };
    let tokens = 40; // simple rate limit: 40 messages, refilling 20/s
    const refill = setInterval(() => (tokens = Math.min(40, tokens + 20)), 1000);
    const send = (m: ServerMsg) => ws.readyState === 1 && ws.send(JSON.stringify(m));

    ws.on('message', (raw) => {
      if (--tokens < 0) return;
      let msg: ClientMsg;
      try {
        if ((raw as Buffer).length > 16_384) return;
        msg = JSON.parse(String(raw));
      } catch {
        return;
      }
      try {
        this.handle(conn, msg, send);
      } catch (e) {
        console.error('[rooms] handler error', e);
        send({ t: 'error', message: 'Something went wrong with that spell. Try again.' });
      }
    });
    ws.on('close', () => {
      clearInterval(refill);
      this.detach(conn);
    });
  }

  private bind(conn: Conn, room: Room, slot: Slot) {
    this.detach(conn);
    conn.room = room;
    conn.slot = slot;
    const wasConnected = room.sockets[slot].size > 0;
    room.sockets[slot].add(conn);
    if (!wasConnected) {
      const name = room.state.players[slot]?.name ?? 'Your partner';
      const other = slot === 'A' ? 'B' : 'A';
      room.send(other, { t: 'fx', fx: { kind: 'partner', message: `${name} has arrived.` } });
    }
  }

  private detach(conn: Conn) {
    const { room, slot } = conn;
    if (!room || !slot) return;
    room.sockets[slot].delete(conn);
    conn.room = null;
    conn.slot = null;
    if (room.sockets[slot].size === 0) {
      const p = room.state.players[slot];
      if (p) p.paused = false;
      room.send(slot === 'A' ? 'B' : 'A', { t: 'fx', fx: { kind: 'partner', message: `${p?.name ?? 'Your partner'} lost their connection… waiting for them to return.` } });
      room.broadcast();
    }
  }

  private handle(conn: Conn, msg: ClientMsg, send: (m: ServerMsg) => void) {
    switch (msg.t) {
      case 'ping':
        send({ t: 'pong' });
        return;
      case 'create': {
        const room = this.create();
        const token = crypto.randomBytes(18).toString('base64url');
        room.state.players.A = newPlayer('A', token);
        this.bind(conn, room, 'A');
        send({ t: 'joined', code: room.state.code, token, slot: 'A' });
        room.changed();
        return;
      }
      case 'join': {
        const code = String(msg.code ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
        const room = this.rooms.get(code);
        if (!room) return send({ t: 'error', message: 'No chamber answers to that code. Check it and try again.' });
        if (room.state.players.B) return send({ t: 'error', message: 'That chamber already has two wizards. If you were one of them, use the same browser to resume.' });
        const token = crypto.randomBytes(18).toString('base64url');
        room.state.players.B = newPlayer('B', token);
        this.bind(conn, room, 'B');
        send({ t: 'joined', code, token, slot: 'B' });
        room.changed();
        return;
      }
      case 'dev':
        return this.dev(conn, msg, send);
      case 'resume': {
        const room = this.rooms.get(String(msg.code ?? '').toUpperCase());
        const slot = (['A', 'B'] as const).find((s) => {
          const t = room?.state.players[s]?.token;
          return t && typeof msg.token === 'string' && t.length === msg.token.length && crypto.timingSafeEqual(Buffer.from(t), Buffer.from(msg.token));
        });
        if (!room || !slot) return send({ t: 'error', message: 'That adventure could not be found.', fatal: true });
        this.bind(conn, room, slot);
        send({ t: 'joined', code: room.state.code, token: msg.token, slot });
        room.changed();
        return;
      }
    }

    const { room, slot } = conn;
    if (!room || !slot) return send({ t: 'error', message: 'You are not in a chamber yet.' });
    const e = room.engine;
    switch (msg.t) {
      case 'leave':
        this.detach(conn);
        send({ t: 'left' });
        return;
      case 'profile':
        e.setProfile(slot, msg.name, msg.house, msg.avatar);
        break;
      case 'ready':
        e.setReady(slot, msg.ready);
        break;
      case 'start':
        if (!e.start()) return send({ t: 'error', message: 'Both wizards must be present and ready.' });
        break;
      case 'act':
        e.act(slot, String(msg.step), msg.action);
        break;
      case 'hint':
        e.hint(slot, String(msg.step));
        break;
      case 'orb':
        e.findOrb(Number(msg.chapter));
        break;
      case 'presence': {
        const p = room.state.players[slot];
        if (p) p.paused = !!msg.paused;
        break;
      }
      case 'replay-finale':
        e.replayFinale();
        break;
      default:
        return;
    }
    room.changed();
  }

  private dev(conn: Conn, msg: Extract<ClientMsg, { t: 'dev' }>, send: (m: ServerMsg) => void) {
    const check = checkDevPassword(msg.password);
    if (check !== 'ok') return send({ t: 'dev', ok: false, message: check === 'locked' ? 'Too many wrong passwords. Try again in ten minutes.' : 'Wrong password.' });
    if (msg.op === 'check') return send({ t: 'dev', ok: true, message: 'Developer mode unlocked.', steps: DEV_STEPS });
    const room = conn.room;
    if (!room) return send({ t: 'dev', ok: false, message: 'Create or join a chamber first.' });
    const e = room.engine;
    const titleOf = (id: string) => (id === 'finale' ? 'the finale' : `“${DEV_STEPS.find((s) => s.id === id)?.title ?? id}”`);
    let message: string;
    switch (msg.op) {
      case 'solve': {
        const step = currentStep(e.r);
        if (e.r.phase !== 'playing' || !step) return send({ t: 'dev', ok: false, message: 'There is no puzzle to solve right now.' });
        if (!solveCurrentStep(e)) return send({ t: 'dev', ok: false, message: `Could not solve ${titleOf(step.id)}.` });
        message = `solved ${titleOf(step.id)}.`;
        break;
      }
      case 'jump': {
        const target = String(msg.arg ?? '');
        if (!jumpTo(e, target)) return send({ t: 'dev', ok: false, message: `Could not jump to ${titleOf(target)}.` });
        message = `jumped to ${titleOf(target)}.`;
        break;
      }
      case 'restart':
        e.resetProgress('playing');
        message = 'restarted from chapter 1.';
        break;
      case 'lobby':
        e.resetProgress('lobby');
        message = 'back to the common room (progress cleared).';
        break;
      case 'hints':
        if (e.r.phase !== 'playing') return send({ t: 'dev', ok: false, message: 'There is no puzzle right now.' });
        e.revealHints();
        message = 'all hints revealed for this puzzle.';
        break;
      case 'memories':
        e.unlockAllMemories();
        message = 'all five memories unlocked.';
        break;
      default:
        return send({ t: 'dev', ok: false, message: 'Unknown developer action.' });
    }
    room.fx({ kind: 'info', message: `Developer mode: ${message}` });
    room.changed();
    send({ t: 'dev', ok: true, message: `Done: ${message}` });
  }

  sweep() {
    const cutoff = Date.now() - ROOM_TTL_MS;
    for (const [code, room] of this.rooms)
      if (room.state.updatedAt < cutoff && !room.connected().A && !room.connected().B) {
        room.dispose();
        this.rooms.delete(code);
      }
  }
}
