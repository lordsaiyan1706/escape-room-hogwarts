import type { StepDef } from './types.ts';
import { norm } from './types.ts';

// ---------- Step 1: search the Restricted Section ----------
interface Spot { label: string; text: string; x: number; y: number; reveals?: string; needs?: string; usedText?: string }

const SPOTS_A: Record<string, Spot> = {
  globe: {
    label: 'Brass celestial globe', x: 18, y: 56, reveals: 'lens',
    text: 'You turn the globe to the northern stars. With a click its upper half lifts like a lid — inside, wrapped in velvet, lies a LENS OF REVEALING.',
  },
  chest: {
    label: 'Iron-bound chest', x: 62, y: 74, needs: 'key',
    text: 'An old chest bound in iron. Its lock is shaped for a heavy, old-fashioned brass key — and you have none.',
    usedText: 'The brass key turns with a deep clunk. Inside lies a book bound in midnight leather: THE BOOK OF THE CHAMBER.',
  },
  skull: { label: 'Crystal skull', x: 40, y: 30, text: 'The skull’s jaw clacks: "Shhh! This is a LIBRARY."' },
  candle: { label: 'Floating candle', x: 80, y: 18, text: 'The candle bobs out of reach, offended.' },
  inkwell: { label: 'Overturned inkwell', x: 84, y: 60, text: 'The spilled ink rearranges itself into a tiny, very rude doodle of a librarian. It quickly erases itself.' },
};
const SPOTS_B: Record<string, Spot> = {
  hollow: {
    label: 'A suspiciously light book', x: 30, y: 38, reveals: 'key',
    text: '"A History of Magical Locks, Vol. II" weighs almost nothing. Its pages are hollowed out, and nestled inside is a heavy BRASS KEY.',
  },
  page: {
    label: 'Loose blank page', x: 70, y: 66, needs: 'lens',
    text: 'A loose page, apparently blank — but in the corner, a faint watermark of an open eye.',
    usedText: 'Through the Lens of Revealing, silver ink blooms across the page: A PRIMER OF ANCIENT RUNES.',
  },
  owl: { label: 'Stone owl', x: 82, y: 22, text: 'The stone owl swivels its head all the way round and blinks at you. Twice. Unsettling.' },
  drawer: { label: 'Card-catalogue drawer', x: 12, y: 70, text: 'Index cards for "Restricted: Do Not Touch", "Really Restricted", and "We Mean It".' },
  ladder: { label: 'Rolling ladder', x: 52, y: 50, text: 'The ladder glides along the shelves by itself, humming. It seems to be looking for someone.' },
};

const ITEMS = {
  lens: { id: 'lens', name: 'Lens of Revealing', icon: 'lens', description: 'A brass-rimmed lens. Through it, hidden ink becomes visible.' },
  key: { id: 'key', name: 'Brass Key', icon: 'key', description: 'A heavy, old-fashioned brass key with a lion-shaped bow.' },
};

interface SearchState {
  searched: string[];
  used: string[]; // spot ids that had an item used on them
}

function spotsView(spots: Record<string, Spot>, s: SearchState) {
  return Object.entries(spots).map(([id, sp]) => ({
    id,
    label: sp.label,
    x: sp.x,
    y: sp.y,
    needs: sp.needs ?? null,
    text: s.used.includes(id) ? sp.usedText : s.searched.includes(id) ? sp.text : null,
    solved: s.used.includes(id) || (!!sp.reveals && s.searched.includes(id)),
  }));
}

export const c4Search: StepDef<SearchState> = {
  id: 'c4_search',
  chapter: 4,
  title: 'The Restricted Section',
  objective: {
    A: 'Search your side of the Restricted Section. What you find may be meant for your partner — and what they find, for you.',
    B: 'Search your side of the Restricted Section. What you find may be meant for your partner — and what they find, for you.',
  },
  init: () => ({ searched: [], used: [] }),
  view: (s, slot) => ({ spots: spotsView(slot === 'A' ? SPOTS_A : SPOTS_B, s), side: slot === 'A' ? 'east' : 'west' }),
  act(s, slot, a, ctx) {
    const spots = slot === 'A' ? SPOTS_A : SPOTS_B;
    if (a?.type === 'search') {
      const id = String(a.id);
      const sp = spots[id];
      if (!sp || s.searched.includes(id)) return;
      s.searched.push(id);
      if (sp.reveals) {
        const item = ITEMS[sp.reveals as keyof typeof ITEMS];
        ctx.addItem(item);
        ctx.fx({ kind: 'success', message: `Found: ${item.name}! It’s in your shared satchel.`, by: slot });
      } else ctx.fx({ kind: 'sfx', sound: 'tap', by: slot });
    }
    if (a?.type === 'use') {
      const id = String(a.target);
      const sp = spots[id];
      const item = String(a.item);
      if (!sp || !sp.needs || s.used.includes(id)) return;
      if (!ctx.hasItem(item)) return;
      if (item !== sp.needs) {
        ctx.fx({ kind: 'info', message: 'Nothing happens. That isn’t the right thing to use here.', by: slot });
        return;
      }
      s.used.push(id);
      if (!s.searched.includes(id)) s.searched.push(id);
      ctx.fx({ kind: 'success', message: sp.usedText, by: slot });
      if (id === 'page')
        ctx.journal({ id: 'c4-primer', chapter: 4, title: 'A Primer of Ancient Runes', kind: 'rune-primer', data: PRIMER, for: 'B' });
      if (id === 'chest')
        ctx.journal({ id: 'c4-runepage', chapter: 4, title: 'The Book of the Chamber — first page', kind: 'rune-page', data: RUNE_PAGE, for: 'A' });
    }
    if (s.used.includes('chest') && s.used.includes('page'))
      ctx.complete('The Book of the Chamber lies open — but its first page is written entirely in runes.');
  },
  hints: [
    'Click everything on your side. Player 1: the globe isn’t just decoration. Player 2: one book is far too light.',
    'Items go into your SHARED satchel. Open the satchel, choose an item, then click where to use it — on YOUR side of the library.',
    'Player 1 uses the Brass Key (found by Player 2) on the chest. Player 2 uses the Lens of Revealing (found by Player 1) on the blank page.',
  ],
};

// ---------- Step 2: runes ----------
// Opaque rune ids so the rune page sent to Player A gives nothing away.
export const RUNES: Record<string, string> = {
  r1: 'A', r2: 'B', r3: 'D', r4: 'E', r5: 'F', r6: 'G', r7: 'H', r8: 'I', r9: 'K', r10: 'L',
  r11: 'M', r12: 'N', r13: 'O', r14: 'P', r15: 'R', r16: 'S', r17: 'T', r18: 'U', r19: 'W', r20: 'Y',
};
export const RUNE_MESSAGE = 'FIRST LETTERS SPEAK';
const letterToRune = Object.fromEntries(Object.entries(RUNES).map(([k, v]) => [v, k]));
const RUNE_PAGE = RUNE_MESSAGE.split(' ').map((w) => w.split('').map((ch) => letterToRune[ch]));
const PRIMER = {
  runes: Object.entries(RUNES).map(([id, letter]) => ({ id, letter })),
  special: { id: 'bond', meaning: 'The Joining Rune — "two who are one". Never written alone; only at the end of a great secret.' },
};

interface RuneState { attempts: number }

export const c4Runes: StepDef<RuneState> = {
  id: 'c4_runes',
  chapter: 4,
  title: 'The Book of the Chamber',
  objective: {
    A: 'The first page is written in runes. Describe each rune to your partner, word by word.',
    B: 'Your primer translates runes into letters. Decode what your partner describes, then speak the message to the book.',
  },
  init: () => ({ attempts: 0 }),
  view: (s, slot) => (slot === 'A' ? { role: 'page', words: RUNE_PAGE, attempts: s.attempts } : { role: 'primer', primer: PRIMER, attempts: s.attempts }),
  act(s, slot, a, ctx) {
    if (a?.type !== 'answer') return;
    const guess = norm(a.text, 60);
    if (!guess) return;
    if (guess === norm(RUNE_MESSAGE)) {
      ctx.journal({ id: 'c4-message', chapter: 4, title: 'The runes decoded', text: '"FIRST LETTERS SPEAK" — the first instruction of the Book of the Chamber.' });
      ctx.complete('The runes flare silver: "FIRST LETTERS SPEAK". Behind you, six books slide out of the shelves and shuffle themselves…');
    } else {
      s.attempts++;
      ctx.fx({ kind: 'fail', message: 'The ink shivers and stays dark. Three words — check each rune again.', by: slot });
    }
  },
  hints: [
    'Three words: five runes, seven runes, five runes. Player 1 describes the shapes (lines, hooks, circles); Player 2 finds them in the primer.',
    'The first word starts with F and the third word starts with S.',
    'The message is "FIRST LETTERS SPEAK".',
  ],
};

// ---------- Step 3: shelf arrangement ----------
export const BOOKS = [
  { id: 'blue', color: '#1f3a78', title: 'Astral Charts of the Northern Sky' },
  { id: 'green', color: '#1f5a3a', title: 'Legends of the Lake' },
  { id: 'brown', color: '#6b4423', title: 'Wandlore & the Wisdom of Wood' },
  { id: 'crimson', color: '#7d1626', title: 'Alchemy for the Ardent' },
  { id: 'white', color: '#d9d4c7', title: 'Yuletide Charms & Winter Wonders' },
  { id: 'gold', color: '#b88a2e', title: 'Secrets of the Sealed Chamber' },
];
export const SOLUTION = ['blue', 'green', 'brown', 'crimson', 'white', 'gold'];
const START = ['white', 'brown', 'gold', 'blue', 'crimson', 'green'];
const CLUES_A = [
  'The gold book guards the right-hand end of the shelf.',
  'The crimson book stands immediately to the left of the white book.',
  'The green book stands at neither end.',
];
const CLUES_B = [
  'The blue book stands to the left of every other book.',
  'Exactly one book stands between the blue book and the brown book.',
  'The brown book stands somewhere between the green book and the crimson book.',
];

interface ShelfState { order: string[]; swaps: number }

export const c4Shelf: StepDef<ShelfState> = {
  id: 'c4_shelf',
  chapter: 4,
  title: 'The Shuffled Shelf',
  objective: {
    A: 'Six books must be put in order. You hold three of Madam Pennyworth’s clues; your partner holds the other three.',
    B: 'Six books must be put in order. You hold three of Madam Pennyworth’s clues; your partner holds the other three.',
  },
  init: () => ({ order: [...START], swaps: 0 }),
  enter(_s, ctx) {
    ctx.journal({ id: 'c4-clues-A', chapter: 4, title: 'Madam Pennyworth’s clues (your half)', kind: 'clues', data: CLUES_A, text: CLUES_A.join('\n'), for: 'A' });
    ctx.journal({ id: 'c4-clues-B', chapter: 4, title: 'Madam Pennyworth’s clues (your half)', kind: 'clues', data: CLUES_B, text: CLUES_B.join('\n'), for: 'B' });
  },
  view: (s, slot) => ({
    // Spines show colour only while shuffled; titles are revealed when the order is right.
    books: s.order.map((id) => ({ id, color: BOOKS.find((b) => b.id === id)!.color, name: id })),
    clues: slot === 'A' ? CLUES_A : CLUES_B,
    swaps: s.swaps,
  }),
  act(s, slot, a, ctx) {
    if (a?.type !== 'swap') return;
    const i = Number(a.i);
    const j = Number(a.j);
    if (!(i >= 0 && i < 6 && j >= 0 && j < 6) || i === j) return;
    [s.order[i], s.order[j]] = [s.order[j], s.order[i]];
    s.swaps++;
    ctx.fx({ kind: 'sfx', sound: 'book', by: slot });
    if (s.order.every((id, k) => id === SOLUTION[k])) {
      ctx.journal({
        id: 'c4-shelf',
        chapter: 4,
        title: 'The ordered shelf',
        text: SOLUTION.map((id, k) => `${k + 1}. ${BOOKS.find((b) => b.id === id)!.title}`).join('\n'),
      });
      ctx.complete('The six books glow in a row, and their golden titles appear on the spines at last.');
    }
  },
  hints: [
    'Read all six clues aloud between you and fix the certain positions first: one clue pins down the far left, another the far right.',
    'Blue is first, gold is last, and brown is third. Crimson and white sit side by side.',
    'Left to right: blue, green, brown, crimson, white, gold.',
  ],
};

// ---------- Step 4: the spoken word ----------
export const SHELF_WORD = 'ALWAYS';
interface WordState { attempts: number; open: boolean }

export const c4Word: StepDef<WordState> = {
  id: 'c4_word',
  chapter: 4,
  title: 'What the First Letters Speak',
  objective: {
    A: 'The book said: "First letters speak." Read the shelf, and speak the word to the Book of the Chamber.',
    B: 'The book said: "First letters speak." Read the shelf, and speak the word to the Book of the Chamber.',
  },
  init: () => ({ attempts: 0, open: false }),
  view: (s) => ({ books: BOOKS.map((b) => ({ ...b })).sort((x, y) => SOLUTION.indexOf(x.id) - SOLUTION.indexOf(y.id)), attempts: s.attempts }),
  act(s, slot, a, ctx) {
    if (a?.type !== 'answer') return;
    const guess = norm(a.text, 30);
    if (!guess) return;
    if (guess === SHELF_WORD) {
      s.open = true;
      ctx.journal({
        id: 'c4-secret',
        chapter: 4,
        title: 'The Secret of the Chamber',
        kind: 'note',
        data: { rune: 'bond' },
        text: 'A hidden compartment opened. Inside, one page and one rune: the Joining Rune, "two who are one". The page reads: "The Chamber opens only for those who bear this rune together."',
      });
      ctx.complete('"Always," you say together. The spine of the gold book splits open — a hidden compartment, and inside, a single rune that glows like a heartbeat.');
    } else {
      s.attempts++;
      ctx.fx({ kind: 'fail', message: 'The book remains silent. Read the FIRST LETTER of each title, left to right.', by: slot });
    }
  },
  hints: [
    'Look at the first letter of each title on the shelf.',
    'A… L… W… — keep going.',
    'The word is ALWAYS.',
  ],
};

export const chapter4 = [c4Search, c4Runes, c4Shelf, c4Word];
