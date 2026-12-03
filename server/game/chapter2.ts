import type { StepDef } from './types.ts';

export interface Ingredient {
  id: string;
  name: string;
  guide: string; // field-guide description (Player B)
  lore: string;
  // visuals (Player A)
  shape: 'round' | 'slender' | 'square' | 'wide' | 'teardrop' | 'tall';
  contents: 'powder' | 'strand' | 'leaves' | 'liquid';
  color: string;
  glow?: string;
}

export const INGREDIENTS: Ingredient[] = [
  {
    id: 'moonstone', name: 'Moonstone Dust', shape: 'round', contents: 'powder', color: '#c9d3e0',
    guide: 'A fine SILVER POWDER that glitters faintly. Kept in a ROUND flask with a star-shaped stopper.',
    lore: 'Ground from the stone that waxes and wanes with the moon.',
  },
  {
    id: 'unicorn', name: 'Unicorn Hair', shape: 'slender', contents: 'strand', color: '#f4f1ea',
    guide: 'A single SILVER-WHITE STRAND, loosely coiled. Kept in a long, SLENDER tube.',
    lore: 'Freely given, never taken.',
  },
  {
    id: 'asphodel', name: 'Root of Asphodel', shape: 'square', contents: 'powder', color: '#c6a7d8',
    guide: 'A PALE LILAC POWDER, ground from a root. Kept in a SQUARE jar.',
    lore: 'The flower that grows on the meadows of the dead.',
  },
  {
    id: 'wolfsbane', name: 'Wolfsbane', shape: 'wide', contents: 'leaves', color: '#4b2e6b',
    guide: 'Dried, DARK VIOLET LEAVES. Kept in a WIDE, squat jar with a cork.',
    lore: 'Also called monkshood. Handle with gloves.',
  },
  {
    id: 'phoenix', name: 'Phoenix Tears', shape: 'teardrop', contents: 'liquid', color: '#fff3c4', glow: '#ffcf5a',
    guide: 'A CLEAR LIQUID with a warm GOLDEN shimmer. Kept in a TEARDROP vial.',
    lore: 'Shed by the bird that is reborn from its own flames.',
  },
  {
    id: 'dragon', name: "Dragon's Blood", shape: 'tall', contents: 'liquid', color: '#8e1020',
    guide: 'A thick CRIMSON LIQUID. Kept in a TALL bottle sealed with black wax.',
    lore: 'Twelve uses, none of them gentle.',
  },
];
// Shelf order (bottles numbered I..VI from left to right)
export const SHELF = ['asphodel', 'phoenix', 'wolfsbane', 'moonstone', 'dragon', 'unicorn'];
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

const ingredientVisual = (id: string) => {
  const g = INGREDIENTS.find((x) => x.id === id)!;
  return { shape: g.shape, contents: g.contents, color: g.color, glow: g.glow };
};

interface LabelState {
  assign: (string | null)[]; // label (ingredient id) per shelf position
  attempts: number;
  lastCorrect: number | null;
}

export const c2Labels: StepDef<LabelState> = {
  id: 'c2_labels',
  chapter: 2,
  title: 'The Unlabelled Shelf',
  objective: {
    A: 'Every label has peeled off. Describe each bottle to your partner and stick the right label on it.',
    B: 'You hold Professor Vane’s field guide. Help your partner match every bottle to its name.',
  },
  init: () => ({ assign: SHELF.map(() => null), attempts: 0, lastCorrect: null }),
  enter(_s, ctx) {
    ctx.journal({
      id: 'c2-guide',
      chapter: 2,
      title: 'Vane’s Field Guide to the Store Cupboard',
      kind: 'note',
      data: INGREDIENTS.map((g) => ({ name: g.name, text: g.guide, lore: g.lore })),
      text: INGREDIENTS.map((g) => `${g.name}: ${g.guide} ${g.lore}`).join('\n'),
      for: 'B',
    });
  },
  view(s, slot) {
    const labels = INGREDIENTS.map((g) => ({ id: g.id, name: g.name }));
    if (slot === 'A')
      return {
        role: 'shelf',
        bottles: SHELF.map((id, i) => ({ pos: i, numeral: ROMAN[i], ...ingredientVisual(id), label: s.assign[i] })),
        labels,
        attempts: s.attempts,
        lastCorrect: s.lastCorrect,
      };
    return {
      role: 'guide',
      guide: INGREDIENTS.map((g) => ({ id: g.id, name: g.name, text: g.guide, lore: g.lore })),
      assigned: SHELF.map((_, i) => ({ numeral: ROMAN[i], label: s.assign[i] })),
      labels,
      attempts: s.attempts,
      lastCorrect: s.lastCorrect,
    };
  },
  act(s, slot, a, ctx) {
    if (slot !== 'A') return;
    if (a?.type === 'assign') {
      const pos = Number(a.pos);
      if (!(pos >= 0 && pos < SHELF.length)) return;
      const label = a.label == null ? null : String(a.label);
      if (label && !INGREDIENTS.some((g) => g.id === label)) return;
      // a label can only be on one bottle at a time
      if (label) s.assign = s.assign.map((l) => (l === label ? null : l));
      s.assign[pos] = label;
      ctx.fx({ kind: 'sfx', sound: 'tap', by: slot });
    }
    if (a?.type === 'check') {
      if (s.assign.some((l) => !l)) {
        ctx.fx({ kind: 'info', message: 'Every bottle needs a label first.', by: slot });
        return;
      }
      const correct = s.assign.filter((l, i) => l === SHELF[i]).length;
      s.attempts++;
      s.lastCorrect = correct;
      if (correct === SHELF.length) {
        ctx.journal({
          id: 'c2-shelf',
          chapter: 2,
          title: 'The labelled shelf',
          text: SHELF.map((id, i) => `${ROMAN[i]}: ${INGREDIENTS.find((g) => g.id === id)!.name}`).join('\n'),
        });
        ctx.complete('"Adequate," drawls the apparition of Professor Vane. "Now — brew."');
      } else
        ctx.fx({
          kind: 'fail',
          message: `Only ${correct} of 6 labels hold fast. The rest curl and drop to the floor.`,
          by: slot,
        });
    }
  },
  hints: [
    'Player 1 describes the SHAPE of each bottle and what is inside; Player 2 matches it to the guide.',
    'There are two silvery things (a powder and a hair) and two purple things (a powder and leaves). The jar shape tells them apart.',
    'Bottle I is the square jar (Asphodel). Bottle II is the teardrop vial (Phoenix Tears). Work out the rest from there.',
  ],
};

// ----- The brew -----
type BrewStep =
  | { kind: 'flame'; level: 1 | 2 | 3 }
  | { kind: 'add'; ingredient: string }
  | { kind: 'stir'; dir: 'cw' | 'ccw'; count: number };

export const RECIPE: BrewStep[] = [
  { kind: 'flame', level: 1 },
  { kind: 'add', ingredient: 'asphodel' },
  { kind: 'stir', dir: 'cw', count: 3 },
  { kind: 'add', ingredient: 'moonstone' },
  { kind: 'flame', level: 3 },
  { kind: 'add', ingredient: 'phoenix' },
  { kind: 'stir', dir: 'ccw', count: 1 },
];
// What each half of the torn recipe says. Player A's half tells Player B what to do, and vice versa.
const RECIPE_TEXT = [
  'Kindle the flame — LOW, and no more.',
  'Add the powdered root of the flower that grows on the meadows of the dead.',
  'Stir three times sunwise (clockwise).',
  'Add the dust of the stone that waxes and wanes with the night.',
  'Let the fire ROAR — the highest flame.',
  'Add the tears of the bird that is reborn from fire.',
  'One turn against the sun (counter-clockwise) — and not one more.',
];
const BREW_COLORS = ['#2b3a2e', '#3a4f3c', '#7b5f9e', '#8d73b8', '#b7c1d6', '#c9cfe0', '#f1b48a', '#f4c2a1'];

interface BrewState {
  pos: number; // index into RECIPE
  stirs: number; // stirs done in current stir step
  flame: number; // 0..3
  fails: number;
  done: boolean;
  lastAdded: string | null;
}

export const c2Brew: StepDef<BrewState> = {
  id: 'c2_brew',
  chapter: 2,
  title: 'The Draught of Two Hearts',
  objective: {
    A: 'You hold one half of a torn recipe — but YOUR half describes the fire and the stirring, which only your partner controls. You add the ingredients.',
    B: 'You hold one half of a torn recipe — but YOUR half names the ingredients, which only your partner can add. You control the fire and the spoon.',
  },
  init: () => ({ pos: 0, stirs: 0, flame: 0, fails: 0, done: false, lastAdded: null }),
  enter(_s, ctx) {
    for (const slot of ['A', 'B'] as const) {
      const idx = RECIPE_TEXT.map((_, i) => i).filter((i) => (slot === 'A' ? i % 2 === 0 : i % 2 === 1));
      ctx.journal({
        id: `c2-recipe-${slot}`,
        chapter: 2,
        title: 'Torn recipe: the Draught of Two Hearts',
        kind: 'recipe-half',
        data: idx.map((i) => ({ numeral: ROMAN[i], text: RECIPE_TEXT[i] })),
        text: idx.map((i) => `${ROMAN[i]}. ${RECIPE_TEXT[i]}`).join('\n'),
        for: slot,
      });
    }
  },
  view(s, slot) {
    const idx = RECIPE_TEXT.map((_, i) => i).filter((i) => (slot === 'A' ? i % 2 === 0 : i % 2 === 1));
    return {
      role: slot === 'A' ? 'ingredients' : 'fire',
      recipe: idx.map((i) => ({ numeral: ROMAN[i], text: RECIPE_TEXT[i] })),
      bottles:
        slot === 'A'
          ? SHELF.map((id, i) => ({ pos: i, numeral: ROMAN[i], id, name: INGREDIENTS.find((g) => g.id === id)!.name, ...ingredientVisual(id) }))
          : undefined,
      progress: s.pos,
      total: RECIPE.length,
      flame: s.flame,
      stirs: s.stirs,
      color: BREW_COLORS[Math.min(s.pos, BREW_COLORS.length - 1)],
      fails: s.fails,
      done: s.done,
    };
  },
  act(s, slot, a, ctx) {
    if (s.done) return;
    const expected = RECIPE[s.pos];
    const fail = (why: string) => {
      s.pos = 0;
      s.stirs = 0;
      s.flame = 0;
      s.fails++;
      ctx.fx({ kind: 'sfx', sound: 'poof', by: slot });
      ctx.fx({ kind: 'fail', message: `${why} The cauldron belches grey smoke and empties itself. Begin again from the first line.`, by: slot });
    };
    const advance = () => {
      s.pos++;
      s.stirs = 0;
      ctx.fx({ kind: 'sfx', sound: 'bubble', by: slot });
      if (s.pos >= RECIPE.length) {
        s.done = true;
        ctx.journal({
          id: 'c2-brewed',
          chapter: 2,
          title: 'The Draught of Two Hearts',
          text: 'Brewed! It shimmered rose-gold. In order: low flame, Asphodel, three stirs clockwise, Moonstone, high flame, Phoenix Tears, one stir counter-clockwise.',
        });
        ctx.complete('The draught turns a shimmering rose-gold. Two curls of steam rise and twine into a single heart.');
      }
    };
    if (a?.type === 'add' && slot === 'A') {
      const id = String(a.ingredient);
      if (!INGREDIENTS.some((g) => g.id === id)) return;
      s.lastAdded = id;
      if (expected.kind === 'add' && expected.ingredient === id) advance();
      else fail(`The ${INGREDIENTS.find((g) => g.id === id)!.name} hisses angrily — that was not the right moment for it.`);
    }
    if (a?.type === 'flame' && slot === 'B') {
      const level = Number(a.level);
      if (!(level >= 0 && level <= 3) || level === s.flame) return;
      s.flame = level;
      if (expected.kind === 'flame' && expected.level === level) advance();
      else fail('The flames lurch wildly under the cauldron.');
    }
    if (a?.type === 'stir' && slot === 'B') {
      const dir = a.dir === 'ccw' ? 'ccw' : 'cw';
      if (expected.kind === 'stir' && expected.dir === dir) {
        s.stirs++;
        ctx.fx({ kind: 'sfx', sound: 'stir', by: slot });
        if (s.stirs >= expected.count) advance();
      } else fail('The brew churns the wrong way and clots.');
    }
  },
  hints: [
    'Take turns reading your half of the recipe aloud — your numerals interleave: I, II, III, IV… The other player does what each line says.',
    'Player 2 decodes the ingredient riddles with the lore in Vane’s field guide (meadows of the dead, the waxing stone, the bird reborn).',
    'Order: LOW flame → Root of Asphodel → stir clockwise ×3 → Moonstone Dust → HIGH flame → Phoenix Tears → stir counter-clockwise ×1.',
  ],
};

export const chapter2 = [c2Labels, c2Brew];
