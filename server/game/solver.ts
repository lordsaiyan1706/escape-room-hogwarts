import { safePath } from '../../shared/chess.ts';
import type { DevStep, Slot } from '../../shared/protocol.ts';
import { PASSWORD } from './chapter1.ts';
import { RECIPE, SHELF } from './chapter2.ts';
import { KING_BOARD, KNIGHT_BOARD } from './chapter3.ts';
import { RUNE_MESSAGE, SHELF_WORD, SOLUTION } from './chapter4.ts';
import { LEVERS, STAIR_START, STAIR_TARGET, SEALS } from './chapter5.ts';
import { ALL_STEPS, currentStep, type Engine } from './engine.ts';

/** Every step, in play order, for the developer menu. */
export const DEV_STEPS: DevStep[] = ALL_STEPS.map((s) => ({ id: s.id, chapter: s.chapter, title: s.title }));

/** Lever pulls (0–3 each) that turn the staircases from STAIR_START to STAIR_TARGET. */
function leverPulls(): number[] {
  for (let n = 0; n < 4 ** LEVERS.length; n++) {
    const pulls = LEVERS.map((_, i) => Math.floor(n / 4 ** i) % 4);
    const dirs = [...STAIR_START];
    pulls.forEach((k, i) => LEVERS[i].turns.forEach((t) => (dirs[t] = (dirs[t] + k) % 4)));
    if (dirs.every((d, i) => d === STAIR_TARGET[i])) return pulls;
  }
  throw new Error('staircases cannot be solved');
}

/**
 * Solve the current step by playing its correct moves, so it hands out exactly what real
 * play would (journal clues, items, memories). The step is first reset, so any half-done
 * attempt doesn't get in the way.
 */
export function solveCurrentStep(e: Engine): boolean {
  const step = currentStep(e.r);
  if (!step || e.r.phase !== 'playing') return false;
  const id = step.id;
  const act = (slot: Slot, action: unknown) => e.act(slot, id, action);
  e.quietly(() => {
    e.restartStep();
    switch (id) {
      case 'c1_letter':
        for (let i = 0; i < 7; i++) act('A', { type: 'find', index: i });
        act('B', { type: 'search', id: 'tapestry' });
        break;
      case 'c1_password':
        act('A', { type: 'answer', text: PASSWORD });
        break;
      case 'c1_door':
      case 'c5_hands':
        if (id === 'c1_door') {
          act('A', { type: 'traced' });
          act('B', { type: 'traced' });
        }
        act('A', { type: 'hold', down: true });
        act('B', { type: 'hold', down: true });
        break;
      case 'c2_labels':
        SHELF.forEach((label, pos) => act('A', { type: 'assign', pos, label }));
        act('A', { type: 'check' });
        break;
      case 'c2_brew':
        for (const s of RECIPE) {
          if (s.kind === 'flame') act('B', { type: 'flame', level: s.level });
          if (s.kind === 'add') act('A', { type: 'add', ingredient: s.ingredient });
          if (s.kind === 'stir') for (let i = 0; i < s.count; i++) act('B', { type: 'stir', dir: s.dir });
        }
        break;
      case 'c3_knight':
      case 'c3_king': {
        const b = id === 'c3_knight' ? KNIGHT_BOARD : KING_BOARD;
        for (const sq of safePath(b.piece, b.start, b.goal, b.black)!.slice(1)) act(b.mover, { type: 'move', to: sq });
        break;
      }
      case 'c4_search':
        act('A', { type: 'search', id: 'globe' });
        act('B', { type: 'search', id: 'hollow' });
        act('A', { type: 'use', item: 'key', target: 'chest' });
        act('B', { type: 'use', item: 'lens', target: 'page' });
        break;
      case 'c4_runes':
        act('B', { type: 'answer', text: RUNE_MESSAGE });
        break;
      case 'c4_shelf': {
        const order = e.r.stepStates[id].order.slice() as string[];
        for (let i = 0; i < order.length; i++) {
          const j = order.indexOf(SOLUTION[i]);
          if (j !== i) {
            act('A', { type: 'swap', i, j });
            [order[i], order[j]] = [order[j], order[i]];
          }
        }
        break;
      }
      case 'c4_word':
        act('B', { type: 'answer', text: SHELF_WORD });
        break;
      case 'c5_stairs':
        leverPulls().forEach((k, n) => {
          for (let i = 0; i < k; i++) act('B', { type: 'lever', n });
        });
        break;
      case 'c5_seals':
        SEALS.forEach((seal, i) => {
          const want = seal.options.indexOf(seal.answer as never);
          for (let k = 0; k < seal.options.length && e.r.stepStates[id].idx[i] !== want; k++) act(seal.owner, { type: 'turn', seal: i, dir: 1 });
        });
        act('A', { type: 'press' });
        break;
    }
  });
  return currentStep(e.r)?.id !== id || e.r.phase !== 'playing';
}

/** Start over and solve every step before `target` (a step id, or 'finale' to finish the game). */
export function jumpTo(e: Engine, target: string): boolean {
  if (target !== 'finale' && !DEV_STEPS.some((s) => s.id === target)) return false;
  e.quietly(() => {
    e.resetProgress('playing');
    for (let guard = 0; guard < DEV_STEPS.length + 1; guard++) {
      if (e.r.phase !== 'playing' || currentStep(e.r)?.id === target) break;
      if (!solveCurrentStep(e)) break;
    }
    if (e.r.phase === 'finale') e.r.finaleStartedAt = Date.now() + 1500;
  });
  return target === 'finale' ? e.r.phase === 'finale' : currentStep(e.r)?.id === target;
}
