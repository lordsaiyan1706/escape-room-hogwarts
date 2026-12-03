import type { Slot } from '../../shared/protocol.ts';
import type { StepDef } from './types.ts';
import { handleHold, holdView, initHold, reviveHold, type HoldState } from './hold.ts';
import { CIPHER } from './chapter1.ts';
import { INGREDIENTS } from './chapter2.ts';

// ---------- Step 1: the shifting staircases ----------
// Orientation 0..3 = north, east, south, west. Each lever turns some staircases a quarter-turn clockwise.
export const LEVERS = [
  { name: 'The Lion Lever', turns: [0, 1] },
  { name: 'The Eagle Lever', turns: [1, 2] },
  { name: 'The Badger Lever', turns: [2] },
];
export const STAIR_START = [2, 0, 1];
export const STAIR_TARGET = [3, 3, 0];
const DIRS = ['north', 'east', 'south', 'west'];

interface StairState { dirs: number[]; pulls: number; done: boolean }

export const c5Stairs: StepDef<StairState> = {
  id: 'c5_stairs',
  chapter: 5,
  title: 'The Shifting Staircases',
  objective: {
    A: 'From the gallery you can see the three staircases and where each must point to reach the hidden door. Your partner works the levers.',
    B: 'You stand by three enchanted levers in the dark. Each turns certain staircases. Your partner can see where the stairs lead.',
  },
  init: () => ({ dirs: [...STAIR_START], pulls: 0, done: false }),
  view: (s, slot) =>
    slot === 'A'
      ? { role: 'map', dirs: s.dirs, target: STAIR_TARGET, dirNames: DIRS, pulls: s.pulls }
      : { role: 'levers', levers: LEVERS.map((l) => ({ name: l.name, text: `Turns ${l.turns.map((t) => ['the first', 'the second', 'the third'][t]).join(' and ')} staircase${l.turns.length > 1 ? 's' : ''} a quarter-turn clockwise.` })), pulls: s.pulls },
  act(s, slot, a, ctx) {
    if (slot !== 'B' || a?.type !== 'lever' || s.done) return;
    const lever = LEVERS[Number(a.n)];
    if (!lever) return;
    for (const t of lever.turns) s.dirs[t] = (s.dirs[t] + 1) % 4;
    s.pulls++;
    ctx.fx({ kind: 'sfx', sound: 'stairs', by: slot });
    if (s.dirs.every((d, i) => d === STAIR_TARGET[i])) {
      s.done = true;
      ctx.complete('With a grinding of ancient stone, the three staircases lock into a single path — down, down, to a round door deep beneath the castle.');
    }
  },
  hints: [
    'Player 1: for each staircase, count how many quarter-turns CLOCKWISE it still needs. Tell Player 2 those three numbers.',
    'Only the Badger Lever turns the third staircase alone; only the Lion Lever turns the first. Start with what the first staircase needs.',
    'From the start: pull the Lion Lever once, the Eagle Lever twice and the Badger Lever once.',
  ],
};

// ---------- Step 2: the four seals ----------
const PIECES = ['K', 'Q', 'R', 'B', 'N', 'P'];
const PIECE_NAMES: Record<string, string> = { K: 'King', Q: 'Queen', R: 'Rook', B: 'Bishop', N: 'Knight', P: 'Pawn' };
const SEAL_RUNES = ['r5', 'bond', 'r13', 'r19', 'r8', 'r16'];

export const SEALS = [
  {
    name: 'The Seal of the Letter',
    owner: 'A' as Slot,
    kind: 'glyph',
    options: Object.keys(CIPHER),
    answer: 'crown',
    riddle: 'The First Seal remembers the gate. Set it to the sign that, in the Founders’ cipher, stood for the FIRST letter of the word that opened it.',
  },
  {
    name: 'The Seal of the Cauldron',
    owner: 'A' as Slot,
    kind: 'ingredient',
    options: INGREDIENTS.map((g) => g.id),
    answer: 'phoenix',
    riddle: 'The Second Seal remembers the cauldron. Set it to the LAST ingredient that fell into the Draught of Two Hearts.',
  },
  {
    name: 'The Seal of the Board',
    owner: 'B' as Slot,
    kind: 'piece',
    options: PIECES,
    answer: 'N',
    riddle: 'The Third Seal remembers the board. Set it to the piece that LEAPT through the mist.',
  },
  {
    name: 'The Seal of the Book',
    owner: 'B' as Slot,
    kind: 'rune',
    options: SEAL_RUNES,
    answer: 'bond',
    riddle: 'The Fourth Seal remembers the book. Set it to the rune the Chamber’s secret named as YOURS.',
  },
];

const optionLabel = (kind: string, id: string) =>
  kind === 'ingredient' ? INGREDIENTS.find((g) => g.id === id)!.name : kind === 'piece' ? PIECE_NAMES[id] : id;

interface SealState { idx: number[]; attempts: number; lastLit: number | null }

export const c5Seals: StepDef<SealState> = {
  id: 'c5_seals',
  chapter: 5,
  title: 'The Door of Four Seals',
  objective: {
    A: 'You turn the first two seals, but the riddles for them are written on your partner’s side of the door. You can read the riddles for theirs.',
    B: 'You turn the last two seals, but the riddles for them are written on your partner’s side of the door. You can read the riddles for theirs.',
  },
  init: () => ({ idx: [3, 0, 0, 0], attempts: 0, lastLit: null }),
  view: (s, slot) => ({
    seals: SEALS.map((seal, i) => ({
      name: seal.name,
      kind: seal.kind,
      mine: seal.owner === slot,
      options: seal.options.map((o) => ({ id: o, label: optionLabel(seal.kind, o) })),
      current: s.idx[i],
      riddle: seal.owner !== slot ? seal.riddle : null,
    })),
    attempts: s.attempts,
    lastLit: s.lastLit,
  }),
  act(s, slot, a, ctx) {
    if (a?.type === 'turn') {
      const i = Number(a.seal);
      const seal = SEALS[i];
      if (!seal || seal.owner !== slot) return;
      const n = seal.options.length;
      s.idx[i] = (s.idx[i] + (a.dir === -1 ? n - 1 : 1)) % n;
      ctx.fx({ kind: 'sfx', sound: 'dial', by: slot });
    }
    if (a?.type === 'press') {
      const lit = SEALS.filter((seal, i) => seal.options[s.idx[i]] === seal.answer).length;
      s.attempts++;
      s.lastLit = lit;
      if (lit === 4) {
        ctx.journal({ id: 'c5-seals', chapter: 5, title: 'The Four Seals', text: 'Crown — Phoenix Tears — Knight — the Joining Rune. Every chapter of our story, set into one door.' });
        ctx.complete('All four seals blaze with light. Between them, the outline of two hands appears in the stone.');
      } else ctx.fx({ kind: 'fail', message: `${lit} of the four seals flare — and fade. The door does not move.`, by: slot });
    }
  },
  hints: [
    'Each riddle points back to an earlier chapter. Your journals still hold everything — the cipher, the recipe, the board, the book.',
    'First seal: the password began with F. Second: the recipe’s last ingredient. Third: which chess piece moves in an L? Fourth: the rune from the hidden compartment.',
    'Crown — Phoenix Tears — Knight — the Joining Rune (the rune of "two who are one").',
  ],
};

// ---------- Step 3: hands on the door ----------
export const c5Hands: StepDef<HoldState> = {
  id: 'c5_hands',
  chapter: 5,
  title: 'Two Hands, One Door',
  objective: {
    A: 'Place your hand on the door — together. Hold, and do not let go.',
    B: 'Place your hand on the door — together. Hold, and do not let go.',
  },
  init: () => initHold(),
  revive: (s) => reviveHold(s),
  view: (s) => holdView(s),
  act(s, slot, a, ctx) {
    if (a?.type !== 'hold') return;
    handleHold(s, slot, !!a.down, ctx, () => ctx.complete('The Enchanted Chamber opens.'));
  },
  hints: [
    'Both of you press and hold the hand-print at the same time.',
    'Keep holding for about two seconds.',
    'Count down out loud together, then hold.',
  ],
};

export const chapter5 = [c5Stairs, c5Seals, c5Hands];
