import type { Slot } from '../../shared/protocol.ts';
import type { StepCtx } from './types.ts';

/** Shared "both players hold at the same time" mechanic. */
export interface HoldState {
  holding: Record<Slot, number | null>;
}

export const HOLD_MS = 1600;

export function initHold(): HoldState {
  return { holding: { A: null, B: null } };
}

export function reviveHold(h: HoldState) {
  h.holding = { A: null, B: null };
}

/**
 * Update a player's hold. When both hold simultaneously for HOLD_MS, onBoth runs.
 * Returns true if the action was a hold action.
 */
export function handleHold(h: HoldState, slot: Slot, down: boolean, ctx: StepCtx, onBoth: () => void) {
  h.holding[slot] = down ? ctx.now() : null;
  if (down) ctx.fx({ kind: 'sfx', sound: 'charge', by: slot });
  if (h.holding.A && h.holding.B) {
    const since = Math.max(h.holding.A, h.holding.B);
    ctx.later(HOLD_MS + 50, () => {
      if (h.holding.A && h.holding.B && Math.max(h.holding.A, h.holding.B) === since) {
        h.holding = { A: null, B: null };
        onBoth();
      }
    });
  }
}

export function holdView(h: HoldState) {
  return { holdingA: !!h.holding.A, holdingB: !!h.holding.B, holdMs: HOLD_MS };
}
