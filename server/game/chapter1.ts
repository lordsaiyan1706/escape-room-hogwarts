import type { StepDef } from './types.ts';
import { norm } from './types.ts';
import { handleHold, holdView, initHold, reviveHold, type HoldState } from './hold.ts';

// The Founders' cipher: glyph -> letter. Only Player B ever receives this table.
export const CIPHER: Record<string, string> = {
  moon: 'L',
  star: 'D',
  owl: 'A',
  key: 'S',
  flame: 'I',
  feather: 'E',
  crown: 'F',
  eye: 'R',
  wave: 'T',
  leaf: 'O',
  sun: 'N',
  hourglass: 'M',
};
export const PASSWORD = 'FIDELIS';
// The hidden ink on the letter (Player A only), in reading order, with positions on the parchment (%).
const HIDDEN = [
  { glyph: 'crown', x: 14, y: 18 },
  { glyph: 'flame', x: 82, y: 27 },
  { glyph: 'star', x: 9, y: 47 },
  { glyph: 'feather', x: 88, y: 58 },
  { glyph: 'moon', x: 20, y: 78 },
  { glyph: 'flame', x: 64, y: 86 },
  { glyph: 'key', x: 46, y: 95 },
];

const SPOTS: Record<string, { label: string; text: string; x: number; y: number }> = {
  armour: {
    label: 'Suit of armour',
    text: 'The armour creaks and lifts its visor politely. It is empty, and has nothing to say.',
    x: 13, y: 58,
  },
  portrait: {
    label: 'Portrait of a sleeping wizard',
    text: '"Mmh? Cipher? Founders?" the portrait mumbles. "Ask the unicorn… it never shuts up about secrets…" He goes back to sleep.',
    x: 33, y: 34,
  },
  torch: {
    label: 'Iron torch bracket',
    text: 'The flame leans toward you curiously, then settles. Just a torch — a very nosy one.',
    x: 52, y: 30,
  },
  tapestry: {
    label: 'Tapestry of a grazing unicorn',
    text: 'You lift the tapestry. Stitched into its lining is a square of old silk: THE CIPHER OF THE FOUNDERS, twelve signs, twelve letters. You copy it into your journal.',
    x: 72, y: 46,
  },
  window: {
    label: 'Moonlit window',
    text: 'Snow drifts over the grounds. Far below, a lantern bobs toward the forest edge.',
    x: 90, y: 26,
  },
  flagstone: {
    label: 'Loose flagstone',
    text: 'Underneath: a chocolate-frog card, long abandoned. The wizard on it waves and wanders out of frame.',
    x: 45, y: 84,
  },
};

interface LetterState {
  found: boolean[];
  searched: string[];
  tableFound: boolean;
}

export const c1Letter: StepDef<LetterState> = {
  id: 'c1_letter',
  chapter: 1,
  title: 'The Invisible Ink',
  objective: {
    A: 'Raise your wand-light over the letter and uncover every hidden sign. Tell your partner what you see.',
    B: 'Search the corridor. Something here holds the key to reading hidden signs.',
  },
  init: () => ({ found: HIDDEN.map(() => false), searched: [], tableFound: false }),
  view(s, slot) {
    if (slot === 'A')
      return {
        role: 'letter',
        marks: HIDDEN.map((h, i) => ({ ...h, found: s.found[i] })),
        partnerDone: s.tableFound,
      };
    return {
      role: 'corridor',
      spots: Object.entries(SPOTS).map(([id, sp]) => ({
        id,
        label: sp.label,
        x: sp.x,
        y: sp.y,
        text: s.searched.includes(id) ? sp.text : null,
      })),
      partnerDone: s.found.every(Boolean),
    };
  },
  act(s, slot, a, ctx) {
    if (slot === 'A' && a?.type === 'find') {
      const i = Number(a.index);
      if (!(i >= 0 && i < HIDDEN.length) || s.found[i]) return;
      s.found[i] = true;
      ctx.fx({ kind: 'sfx', sound: 'sparkle', by: slot });
      if (s.found.every(Boolean)) {
        ctx.journal({
          id: 'c1-symbols',
          chapter: 1,
          title: 'Hidden signs on the letter',
          kind: 'symbol-sequence',
          data: HIDDEN.map((h) => h.glyph),
          text: 'Seven signs in hidden ink, read from top to bottom.',
          for: 'A',
        });
        ctx.fx({ kind: 'success', message: 'All seven hidden signs revealed — copied into your journal.', by: slot });
      }
    }
    if (slot === 'B' && a?.type === 'search') {
      const id = String(a.id);
      if (!SPOTS[id] || s.searched.includes(id)) return;
      s.searched.push(id);
      if (id === 'tapestry') {
        s.tableFound = true;
        ctx.journal({
          id: 'c1-cipher',
          chapter: 1,
          title: 'The Cipher of the Founders',
          kind: 'cipher-table',
          data: CIPHER,
          for: 'B',
        });
        ctx.fx({ kind: 'success', message: 'The Cipher of the Founders — copied into your journal.', by: slot });
      } else ctx.fx({ kind: 'sfx', sound: 'tap', by: slot });
    }
    if (s.tableFound && s.found.every(Boolean))
      ctx.complete('Signs and cipher found. Now — the portrait guarding the entrance wants a password.');
  },
  hints: [
    'Player 1: sweep your wand-light slowly over the whole letter, especially the margins. Player 2: the sleepy portrait is giving you a clue.',
    'Player 2: lift the tapestry of the unicorn. Player 1: there are seven signs — check the very bottom of the parchment, too.',
    'Once you both have them, Player 1 describes each sign in order and Player 2 looks it up in the cipher.',
  ],
};

interface PasswordState {
  attempts: number;
}

export const c1Password: StepDef<PasswordState> = {
  id: 'c1_password',
  chapter: 1,
  title: 'The Lady in Violet',
  objective: {
    A: 'Read the hidden signs to your partner, in order. Together, speak the password to the portrait.',
    B: 'Translate your partner’s signs with the Founders’ cipher. Together, speak the password to the portrait.',
  },
  init: () => ({ attempts: 0 }),
  view: (s) => ({ attempts: s.attempts, length: PASSWORD.length }),
  act(s, slot, a, ctx) {
    if (a?.type !== 'answer') return;
    const guess = norm(a.text, 40);
    if (!guess) return;
    if (guess === PASSWORD) {
      ctx.complete('"Fidelis — faithful. How fitting," says the Lady in Violet, and swings aside.');
      ctx.journal({ id: 'c1-password', chapter: 1, title: 'The password', text: 'FIDELIS — "faithful". It opened the way to the entrance door.' });
    } else {
      s.attempts++;
      ctx.fx({
        kind: 'fail',
        message: s.attempts > 2 ? '"Not quite, my dears. Seven signs, seven letters — in order."' : '"That is not the word, my dears."',
        by: slot,
      });
    }
  },
  hints: [
    'The password has seven letters — one for each hidden sign on the letter.',
    'Player 1 reads the signs top to bottom; Player 2 finds each sign in the cipher table. The second and sixth signs are the same.',
    'Crown, flame, star, feather, moon, flame, key… The word is Latin for "faithful".',
  ],
};

// Each player traces a different rune with their wand before the lock will accept their hand.
const RUNE_A = [[20, 80], [20, 20], [50, 50], [80, 20], [80, 80]]; // a crescent-like "M" of the moon
const RUNE_B = [[50, 15], [62, 45], [92, 45], [68, 64], [78, 92], [50, 74], [22, 92], [32, 64], [8, 45], [38, 45], [50, 15]]; // a star

interface DoorState extends HoldState {
  traced: { A: boolean; B: boolean };
}

export const c1Door: StepDef<DoorState> = {
  id: 'c1_door',
  chapter: 1,
  title: 'Two Wands, One Lock',
  objective: {
    A: 'Trace your rune on the silver lock, then cast Alohomora together — both wands at once.',
    B: 'Trace your rune on the golden lock, then cast Alohomora together — both wands at once.',
  },
  init: () => ({ traced: { A: false, B: false }, ...initHold() }),
  revive: (s) => reviveHold(s),
  view: (s, slot) => ({
    rune: slot === 'A' ? RUNE_A : RUNE_B,
    lock: slot === 'A' ? 'silver' : 'gold',
    traced: s.traced,
    ...holdView(s),
  }),
  act(s, slot, a, ctx) {
    if (a?.type === 'traced') {
      if (s.traced[slot]) return;
      s.traced[slot] = true;
      ctx.fx({ kind: 'sfx', sound: 'rune', by: slot });
      return;
    }
    if (a?.type === 'hold') {
      if (!s.traced.A || !s.traced.B) {
        if (a.down) ctx.fx({ kind: 'info', message: 'The lock stays cold. Both runes must be traced first.', by: slot });
        s.holding[slot] = null;
        return;
      }
      handleHold(s, slot, !!a.down, ctx, () => ctx.complete('The great door groans open. Beyond it, stairs spiral down into the dungeons…'));
    }
  },
  hints: [
    'Each of you has a different rune. Follow the glowing dots in order with one smooth stroke.',
    'After both runes glow, both of you must press and HOLD the Alohomora button at the same moment.',
    'Count down together — "three, two, one" — and hold for about two seconds without letting go.',
  ],
};

export const chapter1 = [c1Letter, c1Password, c1Door];
