import type { Expression } from '../ui/Bust';

export interface Line {
  who: string; // NPC key
  text: string;
  expr?: Expression;
}

/** Dialogue that plays when a step begins (each player reads at their own pace). */
export const STEP_DIALOGUE: Record<string, Line[]> = {
  c1_letter: [
    { who: 'bramble', text: 'Ah — there you are, the pair of you! The Headmaster said two would come tonight, and here you stand.', expr: 'smile' },
    { who: 'bramble', text: 'That letter of yours has more ink on it than meets the eye. Old trick, that. Needs a bit of wand-light to show itself.', expr: 'sly' },
    { who: 'bramble', text: 'And this corridor — the Founders hid things in plain sight. Have a good look around. I’ll keep watch.', expr: 'warm' },
  ],
  c1_password: [
    { who: 'lady', text: 'Halt, my dears! No one passes the Lady in Violet without the password.', expr: 'stern' },
    { who: 'lady', text: 'And it is not written anywhere you can simply read it. Seven signs, one cipher — and the two of you.', expr: 'sly' },
  ],
  c1_door: [
    { who: 'bramble', text: 'Two locks, two wands. This door’s older than the castle, near enough.', expr: 'neutral' },
    { who: 'bramble', text: 'Each of you traces your own rune. Then — and this is the bit people get wrong — you cast together. At the very same moment.', expr: 'warm' },
  ],
  c2_labels: [
    { who: 'vane', text: 'So. The two who woke the Chamber.', expr: 'stern' },
    { who: 'vane', text: 'Some imbecile has removed every label in my store cupboard. Name them. Correctly.', expr: 'stern' },
    { who: 'vane', text: 'Only then will I allow you anywhere near my cauldron.', expr: 'sly' },
  ],
  c2_brew: [
    { who: 'vane', text: 'The Draught of Two Hearts. I tore the recipe in half myself — a potion for two ought to demand two minds.', expr: 'sly' },
    { who: 'vane', text: 'Your half tells your partner what to do. Read it to them. Line by line, in order.', expr: 'neutral' },
    { who: 'vane', text: 'One mistake and the cauldron empties itself. I do not tolerate waste. …Much.', expr: 'stern' },
  ],
  c3_knight: [
    { who: 'queen', text: 'Welcome, travellers, to the Living Board.', expr: 'warm' },
    { who: 'queen', text: 'Mist clouds the sight of whoever walks it. Only one of you may see the danger at a time.', expr: 'neutral' },
    { who: 'queen', text: 'Knight’s move first. Cross to the far corner without being struck — and without landing where a black piece stands.', expr: 'sly' },
  ],
  c3_king: [
    { who: 'queen', text: 'Splendid. Now the crown passes — and so does the mist.', expr: 'smile' },
    { who: 'queen', text: 'The king walks one square at a time, in any direction. Guide him home.', expr: 'neutral' },
  ],
  c4_search: [
    { who: 'pennyworth', text: 'SHHH! …Oh. Living students. How unusual.', expr: 'surprised' },
    { who: 'pennyworth', text: 'The Book of the Chamber is locked away and its key is hidden. I hid it, actually. I simply forget where.', expr: 'neutral' },
    { who: 'pennyworth', text: 'Search carefully — and share what you find. Nothing in my library is meant to be solved alone.', expr: 'warm' },
  ],
  c4_runes: [
    { who: 'pennyworth', text: 'Ah, the first page is in the old runes. Naturally.', expr: 'neutral' },
    { who: 'pennyworth', text: 'One of you has the page, the other has my primer. Describe, look up, write down. Quietly!', expr: 'stern' },
  ],
  c4_shelf: [
    { who: 'pennyworth', text: 'Oh, bother. The books have shuffled themselves again.', expr: 'surprised' },
    { who: 'pennyworth', text: 'I left notes on their proper order — half with each of you, naturally. Swap two books at a time.', expr: 'sly' },
  ],
  c4_word: [
    { who: 'pennyworth', text: '"First letters speak," the Book said. Well? Read the shelf — and speak.', expr: 'warm' },
  ],
  c5_stairs: [
    { who: 'everhart', text: 'You have come far tonight. Further than anyone in a very long time.', expr: 'warm' },
    { who: 'everhart', text: 'The staircases beneath the castle have minds of their own. Coax them into a single path, and the Chamber will be waiting.', expr: 'smile' },
  ],
  c5_seals: [
    { who: 'everhart', text: 'The door of the Chamber remembers everything you did tonight. Each seal holds one moment of your journey.', expr: 'neutral' },
    { who: 'everhart', text: 'Each riddle is carved on the side opposite its seal. You will need each other one last time.', expr: 'warm' },
  ],
  c5_hands: [{ who: 'everhart', text: 'Together, then. It was always going to be together.', expr: 'smile' }],
};

export const CHAPTER_EPIGRAPH: Record<number, string> = {
  1: 'Where an owl brings a letter, and a corridor keeps its secrets.',
  2: 'Where a cauldron waits, and a recipe has been torn in two.',
  3: 'Where the board is alive, and the mist hides the danger.',
  4: 'Where books whisper, and the old runes still remember.',
  5: 'Where every step you have taken leads to one door.',
};

export const SCENE_FOR_STEP: Record<string, string> = {
  c1_letter: 'corridor',
  c1_password: 'corridor',
  c1_door: 'entrance',
  c2_labels: 'potions',
  c2_brew: 'potions',
  c3_knight: 'chess',
  c3_king: 'chess',
  c4_search: 'library',
  c4_runes: 'library',
  c4_shelf: 'library',
  c4_word: 'library',
  c5_stairs: 'stairs',
  c5_seals: 'chamber',
  c5_hands: 'chamber',
};

export const THEME_FOR_CHAPTER = ['corridor', 'potions', 'chess', 'library', 'chamber'] as const;

/** Where each chapter's hidden memory orb glimmers (percent of the scene). */
export const ORB_POS: Record<number, { x: number; y: number }> = {
  1: { x: 93, y: 78 },
  2: { x: 6, y: 34 },
  3: { x: 90, y: 16 },
  4: { x: 4, y: 88 },
  5: { x: 95, y: 52 },
};
