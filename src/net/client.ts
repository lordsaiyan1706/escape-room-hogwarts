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

const SESSION_KEY = 'ec.session';

function loadSession(): Session | null {
  try {
    const s = JSON.parse(localStorage.getItem(SESSION_KEY) ?? 'null');
    return s && s.code && s.token ? s : null;
  } catch {
    return null;
  }
}

class GameClient {
  private ws: WebSocket | null = null;
  private snap: Snapshot = { dev: null, status: 'idle', view: null, session: loadSession(), error: null, clockOffset: 0 };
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
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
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
    localStorage.removeItem(SESSION_KEY);
    this.set({ session: null, view: null });
  }

  serverNow() {
    return Date.now() + this.snap.clockOffset;
  }
}

export const client = new GameClient();
if (typeof window !== 'undefined') (window as any).__ec = client;

export function useClient() {
  return useSyncExternalStore(client.subscribe, client.get);
}
