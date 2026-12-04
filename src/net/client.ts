import { useSyncExternalStore } from 'react';
import type { ClientMsg, ClientView, DevOp, DevStep, Fx, ServerMsg, Slot } from '../../shared/protocol';

export type ConnStatus = 'idle' | 'connecting' | 'open' | 'reconnecting';

interface Session {
  code: string;
  token: string;
  slot: Slot;
}

export interface DevState {
  ok: boolean;
  message: string;
  steps: DevStep[] | null;
  n: number; // bumps with every reply
}

const DEV_KEY = 'ec.dev';

interface Snapshot {
  dev: DevState | null;
  status: ConnStatus;
  view: ClientView | null;
  session: Session | null;
  error: string | null;
  clockOffset: number; // serverNow - Date.now()
}

function loadSession(key: string): Session | null {
  try {
    const s = JSON.parse(localStorage.getItem(key) ?? 'null');
    return s && s.code && s.token ? s : null;
  } catch {
    return null;
  }
}

class GameClient {
  private ws: WebSocket | null = null;
  private snap: Snapshot;
  constructor(private sessionKey: string) {
    this.snap = { dev: null, status: 'idle', view: null, session: loadSession(sessionKey), error: null, clockOffset: 0 };
  }
  private listeners = new Set<() => void>();
  private fxListeners = new Set<(fx: Fx) => void>();
  private pending: ClientMsg | null = null;
  private retry = 0;
  private retryTimer: number | null = null;
  private heartbeat: number | null = null;
  private wantOpen = false;

  get = () => this.snap;
  subscribe = (l: () => void) => {
    this.listeners.add(l);
    return () => {
      this.listeners.delete(l);
    };
  };
  onFx(l: (fx: Fx) => void) {
    this.fxListeners.add(l);
    return () => {
      this.fxListeners.delete(l);
    };
  }

  private set(patch: Partial<Snapshot>) {
    this.snap = { ...this.snap, ...patch };
    this.listeners.forEach((l) => l());
  }

  hasSession() {
    return !!this.snap.session;
  }

  /** Open the socket (and resume a saved session if there is one). */
  connect() {
    this.wantOpen = true;
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) return;
    const proto = location.protocol === 'https:' ? 'wss' : 'ws';
    const ws = new WebSocket(`${proto}://${location.host}/ws`);
    this.ws = ws;
    this.set({ status: this.retry ? 'reconnecting' : 'connecting' });
    ws.onopen = () => {
      this.retry = 0;
      this.set({ status: 'open', error: null });
      if (this.pending) {
        this.raw(this.pending);
        this.pending = null;
      } else if (this.snap.session) this.raw({ t: 'resume', code: this.snap.session.code, token: this.snap.session.token });
      this.heartbeat = window.setInterval(() => this.raw({ t: 'ping' }), 20_000);
    };
    ws.onmessage = (ev) => {
      let msg: ServerMsg;
      try {
        msg = JSON.parse(ev.data);
      } catch {
        return;
      }
      this.handle(msg);
    };
    ws.onclose = () => {
      if (this.heartbeat) clearInterval(this.heartbeat);
      this.ws = null;
      if (!this.wantOpen) {
        this.set({ status: 'idle' });
        return;
      }
      this.retry++;
      this.set({ status: 'reconnecting' });
      const delay = Math.min(8000, 400 * 2 ** Math.min(this.retry, 5));
      this.retryTimer = window.setTimeout(() => this.connect(), delay);
    };
  }

  private handle(msg: ServerMsg) {
    switch (msg.t) {
      case 'joined': {
        const session = { code: msg.code, token: msg.token, slot: msg.slot };
        localStorage.setItem(this.sessionKey, JSON.stringify(session));
        this.set({ session, error: null });
        break;
      }
      case 'state':
        this.set({ view: msg.view, clockOffset: msg.view.serverNow - Date.now() });
        break;
      case 'fx':
        this.fxListeners.forEach((l) => l(msg.fx));
        break;
      case 'error':
        if (msg.fatal) this.forget();
        this.set({ error: msg.message });
        break;
      case 'left':
        this.forget();
        break;
      case 'dev': {
        if (msg.ok && msg.steps && this.devTry) sessionStorage.setItem(DEV_KEY, this.devTry);
        if (!msg.ok && /password/i.test(msg.message)) sessionStorage.removeItem(DEV_KEY);
        this.devTry = null;
        const prev = this.snap.dev;
        this.set({ dev: { ok: msg.ok, message: msg.message, steps: msg.steps ?? prev?.steps ?? null, n: (prev?.n ?? 0) + 1 } });
        break;
      }
    }
  }

  private raw(msg: ClientMsg) {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(msg));
  }

  send(msg: ClientMsg) {
    if (this.ws?.readyState === WebSocket.OPEN) this.raw(msg);
    else if (msg.t === 'create' || msg.t === 'join' || msg.t === 'dev') {
      this.pending = msg;
      this.connect();
    }
  }

  create() {
    this.forget();
    this.set({ error: null });
    this.send({ t: 'create' });
  }

  join(code: string) {
    this.forget();
    this.set({ error: null });
    this.send({ t: 'join', code });
  }

  resume() {
    this.set({ error: null });
    if (this.ws?.readyState === WebSocket.OPEN && this.snap.session) this.raw({ t: 'resume', code: this.snap.session.code, token: this.snap.session.token });
    else this.connect();
  }

  act(step: string, action: unknown) {
    this.send({ t: 'act', step, action });
  }

  // ---------- developer mode ----------
  private devTry: string | null = null;

  /** Is a developer password saved for this tab? */
  devUnlocked() {
    return !!sessionStorage.getItem(DEV_KEY);
  }
  devUnlock(password: string) {
    this.devTry = password;
    this.send({ t: 'dev', password, op: 'check' });
  }
  dev(op: DevOp, arg?: string) {
    const password = sessionStorage.getItem(DEV_KEY);
    if (!password) return;
    if (op === 'check') this.devTry = password;
    this.send({ t: 'dev', password, op, arg });
  }
  devLock() {
    sessionStorage.removeItem(DEV_KEY);
    this.set({ dev: null });
  }

  clearError() {
    this.set({ error: null });
  }

  /** Leave the room on this device (the adventure stays saved on the server for the partner). */
  leave() {
    this.raw({ t: 'leave' });
    this.forget();
  }

  /** Go back to the menu but keep the session so the adventure can be resumed. */
  suspend() {
    this.wantOpen = false;
    if (this.retryTimer) clearTimeout(this.retryTimer);
    this.ws?.close();
    this.set({ view: null });
  }

  private forget() {
    localStorage.removeItem(this.sessionKey);
    this.set({ session: null, view: null });
  }

  serverNow() {
    return Date.now() + this.snap.clockOffset;
  }
}

/**
 * Solo mode: one browser plays both parts. Two real connections (Player 1 and
 * Player 2) join the same chamber; `client` forwards to whichever is active and
 * the switcher flips between them.
 */
const SOLO_KEY = 'ec.solo';
const players = { A: new GameClient('ec.session'), B: new GameClient('ec.session.p2') };

class ActiveClient {
  private active: Slot = 'A';
  private solo = localStorage.getItem(SOLO_KEY) === '1';
  private listeners = new Set<() => void>();
  private fxListeners = new Set<(fx: Fx) => void>();
  private snap: Snapshot & { solo: boolean; active: Slot } = { ...players.A.get(), solo: this.solo, active: 'A' };

  constructor() {
    for (const slot of ['A', 'B'] as Slot[]) {
      const c = players[slot];
      c.subscribe(() => {
        // Player 1 got its chamber code: bring Player 2 in.
        if (slot === 'A' && this.solo && c.get().session && !players.B.get().session && this.awaitingPartner) {
          this.awaitingPartner = false;
          players.B.join(c.get().session!.code);
        }
        this.emit();
      });
      c.onFx((fx) => {
        if (slot === this.active) this.fxListeners.forEach((l) => l(fx));
      });
    }
  }
  private awaitingPartner = false;

  private cur() {
    return players[this.active];
  }
  private emit() {
    this.snap = { ...this.cur().get(), solo: this.solo, active: this.active };
    this.listeners.forEach((l) => l());
  }
  private both() {
    return this.solo ? [players.A, players.B] : [players.A];
  }

  get = () => this.snap;
  subscribe = (l: () => void) => {
    this.listeners.add(l);
    return () => {
      this.listeners.delete(l);
    };
  };
  onFx(l: (fx: Fx) => void) {
    this.fxListeners.add(l);
    return () => {
      this.fxListeners.delete(l);
    };
  }

  isSolo() {
    return this.solo;
  }
  activeSlot() {
    return this.active;
  }
  /** Show the game through Player 1's ('A') or Player 2's ('B') eyes. */
  switchTo(slot: Slot) {
    if (!this.solo || slot === this.active) return;
    this.active = slot;
    this.emit();
  }
  /** The other player's view, for the switcher. */
  other() {
    return players[this.active === 'A' ? 'B' : 'A'].get();
  }

  hasSession() {
    return players.A.hasSession();
  }
  connect() {
    this.both().forEach((c) => c.connect());
  }
  send(msg: ClientMsg) {
    this.cur().send(msg);
  }
  create() {
    this.setSolo(false);
    players.A.create();
  }
  /** Create a chamber and join it as both players. */
  createSolo() {
    players.B.leave();
    this.setSolo(true);
    this.awaitingPartner = true;
    players.A.create();
  }
  join(code: string) {
    this.setSolo(false);
    players.A.join(code);
  }
  resume() {
    this.both().forEach((c) => c.resume());
  }
  act(step: string, action: unknown) {
    // Hold-together moments need both hands: in solo mode one press holds for both players.
    if (this.solo && (action as { type?: string })?.type === 'hold') {
      players.A.act(step, action);
      players.B.act(step, action);
    } else this.cur().act(step, action);
  }
  clearError() {
    this.cur().clearError();
  }
  devUnlocked() {
    return this.cur().devUnlocked();
  }
  devUnlock(password: string) {
    this.cur().devUnlock(password);
  }
  dev(op: DevOp, arg?: string) {
    this.cur().dev(op, arg);
  }
  devLock() {
    players.A.devLock();
    players.B.devLock();
  }
  leave() {
    this.both().forEach((c) => c.leave());
    this.setSolo(false);
  }
  suspend() {
    this.both().forEach((c) => c.suspend());
  }
  serverNow() {
    return this.cur().serverNow();
  }
  private setSolo(v: boolean) {
    this.solo = v;
    this.active = 'A';
    if (v) localStorage.setItem(SOLO_KEY, '1');
    else localStorage.removeItem(SOLO_KEY);
    this.emit();
  }
}

export const client = new ActiveClient();
if (typeof window !== 'undefined') Object.assign(window as any, { __ec: players.A, __ecB: players.B, __ecActive: client });

export function useClient() {
  return useSyncExternalStore(client.subscribe, client.get);
}
