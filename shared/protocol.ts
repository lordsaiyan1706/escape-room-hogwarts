// Messages and view types shared by the game server and the browser client.

export type Slot = 'A' | 'B';
export const otherSlot = (s: Slot): Slot => (s === 'A' ? 'B' : 'A');

export type House = 'gryffindor' | 'ravenclaw' | 'hufflepuff' | 'slytherin';

export interface AvatarSpec {
  hair: number; // style index
  hairColor: number;
  skin: number;
  eyes: number;
  glasses: boolean;
}

export interface PlayerPublic {
  slot: Slot;
  name: string;
  house: House | null;
  avatar: AvatarSpec;
  connected: boolean;
  ready: boolean;
  paused: boolean;
}

export type Phase = 'lobby' | 'playing' | 'finale';

export interface InventoryItem {
  id: string;
  name: string;
  description: string;
  icon: string; // icon key understood by the client
}

export interface JournalEntry {
  id: string;
  chapter: number;
  title: string;
  /** Plain text, or a structured kind the client renders specially. */
  text?: string;
  kind?: 'cipher-table' | 'symbol-sequence' | 'recipe-half' | 'rune-primer' | 'rune-page' | 'clues' | 'note';
  data?: unknown;
  private: boolean; // true when only you can see it
}

export interface MemoryView {
  chapter: number;
  title: string;
  text: string;
  photo?: string;
}

export interface FinaleView {
  startedAt: number;
  speakerName: string;
  lines: string[];
  finalMessage: string;
  /** [Player 1's name, Player 2's name] as typed in the lobby. */
  names: [string, string];
  /** Who signs the final letter. */
  signedBy: string;
  date: string;
  photo?: string;
  photoCaption?: string;
  signature: string;
  headline: string;
}

export interface StepSummary {
  id: string;
  title: string;
  done: boolean;
}

export interface StepView {
  id: string;
  title: string;
  objective: string;
  data: any; // role-specific puzzle data, shape owned by each puzzle
  hints: string[]; // hints revealed so far (shared by both players)
  hintCount: number;
}

export interface ClientView {
  code: string;
  you: Slot;
  host: Slot;
  players: Partial<Record<Slot, PlayerPublic>>;
  phase: Phase;
  chapter: number; // 1..5 (6 when all done)
  chaptersCompleted: number[];
  steps: StepSummary[]; // steps of the current chapter
  step: StepView | null;
  inventory: InventoryItem[];
  journal: JournalEntry[];
  memories: MemoryView[];
  orbFound: boolean; // memory orb of the current chapter
  finale: FinaleView | null;
  startedAt: number | null;
  serverNow: number;
}

export type Fx =
  | { kind: 'success'; message?: string; by?: Slot }
  | { kind: 'fail'; message: string; by?: Slot }
  | { kind: 'info'; message: string; by?: Slot }
  | { kind: 'sfx'; sound: string; by?: Slot }
  | { kind: 'step-complete'; stepId: string; message?: string }
  | { kind: 'chapter-complete'; chapter: number }
  | { kind: 'memory'; chapter: number }
  | { kind: 'item'; item: InventoryItem }
  | { kind: 'hint'; level: number }
  | { kind: 'partner'; message: string };

export type ClientMsg =
  | { t: 'create' }
  | { t: 'join'; code: string }
  | { t: 'resume'; code: string; token: string }
  | { t: 'leave' }
  | { t: 'profile'; name: string; house: House | null; avatar: AvatarSpec }
  | { t: 'ready'; ready: boolean }
  | { t: 'start' }
  | { t: 'act'; step: string; action: any }
  | { t: 'hint'; step: string }
  | { t: 'orb'; chapter: number }
  | { t: 'presence'; paused: boolean }
  | { t: 'replay-finale' }
  | { t: 'dev'; password: string; op: DevOp; arg?: string }
  | { t: 'ping' };

/** Developer mode (password-protected): test and skip through the adventure. */
export type DevOp = 'check' | 'solve' | 'jump' | 'restart' | 'lobby' | 'hints' | 'memories';
export interface DevStep {
  id: string;
  chapter: number;
  title: string;
}

export type ServerMsg =
  | { t: 'joined'; code: string; token: string; slot: Slot }
  | { t: 'state'; view: ClientView }
  | { t: 'fx'; fx: Fx }
  | { t: 'error'; message: string; fatal?: boolean }
  | { t: 'left' }
  | { t: 'dev'; ok: boolean; message: string; steps?: DevStep[] }
  | { t: 'pong' };

export const DEFAULT_AVATAR: AvatarSpec = { hair: 0, hairColor: 1, skin: 1, eyes: 0, glasses: false };

export const CHAPTERS = [
  { n: 1, title: 'The Mysterious Letter', place: 'Entrance Hall & Torchlit Corridor' },
  { n: 2, title: "The Potion Master's Challenge", place: 'The Dungeon Potions Classroom' },
  { n: 3, title: 'The Enchanted Chessboard', place: 'The Chamber of the Living Board' },
  { n: 4, title: 'The Forbidden Library', place: 'The Restricted Section' },
  { n: 5, title: 'The Enchanted Chamber', place: 'Beneath the Castle' },
] as const;
