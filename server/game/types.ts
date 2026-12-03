import type { Fx, InventoryItem, JournalEntry, Slot } from '../../shared/protocol.ts';

/** Context handed to a puzzle step while it handles an action. */
export interface StepCtx {
  slot: Slot;
  fx(fx: Fx): void;
  addItem(item: InventoryItem): void;
  hasItem(id: string): boolean;
  journal(entry: Omit<JournalEntry, 'private'> & { for?: Slot }): void;
  complete(message?: string): void;
  /** Run fn later (ms); the room is re-broadcast afterwards. Transient: lost on server restart. */
  later(ms: number, fn: () => void): void;
  now(): number;
}

export interface StepDef<S = any> {
  id: string;
  chapter: number;
  title: string;
  objective: Record<Slot, string>;
  init(): S;
  /** Called when the step becomes active: journal entries, items, etc. */
  enter?(s: S, ctx: Omit<StepCtx, 'slot'>): void;
  view(s: S, slot: Slot, hintsUsed: number): any;
  act(s: S, slot: Slot, action: any, ctx: StepCtx): void;
  /** Reset transient state after a server restart (e.g. held buttons). */
  revive?(s: S): void;
  hints: [string, string, string];
}

export const norm = (v: unknown, max = 80) =>
  String(v ?? '')
    .slice(0, max)
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
