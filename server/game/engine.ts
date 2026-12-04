import type {
  AvatarSpec,
  ClientView,
  Fx,
  House,
  InventoryItem,
  JournalEntry,
  Phase,
  Slot,
} from '../../shared/protocol.ts';
import { DEFAULT_AVATAR, otherSlot } from '../../shared/protocol.ts';
import { DEFAULT_PERSONALIZATION, type Personalization } from '../personalization.ts';
import type { StepCtx, StepDef } from './types.ts';
import { chapter1 } from './chapter1.ts';
import { chapter2 } from './chapter2.ts';
import { chapter3 } from './chapter3.ts';
import { chapter4 } from './chapter4.ts';
import { chapter5 } from './chapter5.ts';

export const CHAPTER_STEPS: StepDef[][] = [chapter1, chapter2, chapter3, chapter4, chapter5];
export const ALL_STEPS = CHAPTER_STEPS.flat();
const STEP_BY_ID = new Map(ALL_STEPS.map((s) => [s.id, s]));

export interface PlayerRec {
  slot: Slot;
  token: string;
  name: string;
  house: House | null;
  avatar: AvatarSpec;
  ready: boolean;
  paused: boolean;
}

type StoredJournal = Omit<JournalEntry, 'private'> & { for?: Slot };

export interface RoomState {
  code: string;
  createdAt: number;
  updatedAt: number;
  players: Partial<Record<Slot, PlayerRec>>;
  phase: Phase;
  chapter: number; // 1..5, 6 = finished
  stepIdx: number;
  stepStates: Record<string, any>;
  hintsUsed: Record<string, number>;
  completedSteps: string[];
  chaptersCompleted: number[];
  inventory: InventoryItem[];
  journal: StoredJournal[];
  memories: number[]; // chapters whose memory is unlocked
  orbs: number[]; // chapters whose memory orb was found
  startedAt: number | null;
  finaleStartedAt: number | null;
}

export function newRoomState(code: string): RoomState {
  const now = Date.now();
  return {
    code,
    createdAt: now,
    updatedAt: now,
    players: {},
    phase: 'lobby',
    chapter: 1,
    stepIdx: 0,
    stepStates: {},
    hintsUsed: {},
    completedSteps: [],
    chaptersCompleted: [],
    inventory: [],
    journal: [],
    memories: [],
    orbs: [],
    startedAt: null,
    finaleStartedAt: null,
  };
}

const DEFAULT_NAMES = { A: 'First Wizard', B: 'Second Wizard' } as const;

/** The two names celebrated at the end: what the players typed in the lobby, else the Gift Setup names. */
function finaleNames(r: RoomState, pz: Personalization): [string, string] {
  const pick = (slot: Slot, fallback: string) => {
    const n = r.players[slot]?.name?.trim();
    return n && n !== DEFAULT_NAMES[slot] ? n : fallback;
  };
  return [pick('A', pz.yourName), pick('B', pz.partnerName)];
}

export function newPlayer(slot: Slot, token: string): PlayerRec {
  return { slot, token, name: DEFAULT_NAMES[slot], house: null, avatar: { ...DEFAULT_AVATAR, hair: slot === 'A' ? 0 : 2, hairColor: slot === 'A' ? 1 : 3 }, ready: false, paused: false };
}

export function currentStep(r: RoomState): StepDef | null {
  if (r.phase !== 'playing') return null;
  return CHAPTER_STEPS[r.chapter - 1]?.[r.stepIdx] ?? null;
}

export interface EngineHooks {
  fx(fx: Fx): void;
  later(ms: number, fn: () => void): void;
}

/** Game rules operating on a RoomState. Pure except for hooks (fx broadcast, timers). */
export class Engine {
  constructor(
    public r: RoomState,
    private hooks: EngineHooks,
  ) {}

  /** While set (developer skips), effects are silenced and timers run at once. */
  private quiet: (() => void)[] | null = null;

  private emit(fx: Fx) {
    if (!this.quiet) this.hooks.fx(fx);
  }

  private touch() {
    this.r.updatedAt = Date.now();
  }

  setProfile(slot: Slot, name: string, house: House | null, avatar: AvatarSpec) {
    const p = this.r.players[slot];
    if (!p) return;
    p.name = String(name ?? '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 24) || p.name;
    p.house = (['gryffindor', 'ravenclaw', 'hufflepuff', 'slytherin'] as const).includes(house as any) ? house : null;
    const n = (v: any, max: number) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));
    p.avatar = { hair: n(avatar?.hair, 5), hairColor: n(avatar?.hairColor, 6), skin: n(avatar?.skin, 5), eyes: n(avatar?.eyes, 4), glasses: !!avatar?.glasses };
    this.touch();
  }

  setReady(slot: Slot, ready: boolean) {
    const p = this.r.players[slot];
    if (p && this.r.phase === 'lobby') p.ready = !!ready;
    this.touch();
  }

  canStart() {
    return this.r.phase === 'lobby' && !!this.r.players.A?.ready && !!this.r.players.B?.ready;
  }

  start() {
    if (!this.canStart()) return false;
    this.r.phase = 'playing';
    this.r.startedAt = Date.now();
    this.enterStep();
    this.touch();
    return true;
  }

  private enterStep() {
    const step = currentStep(this.r);
    if (!step) return;
    if (!(step.id in this.r.stepStates)) {
      this.r.stepStates[step.id] = step.init();
      step.enter?.(this.r.stepStates[step.id], this.ctx(null) as any);
    }
  }

  private ctx(slot: Slot | null): StepCtx {
    const r = this.r;
    const stepId = currentStep(r)?.id;
    return {
      slot: slot as Slot,
      fx: (fx) => this.emit(fx),
      addItem: (item) => {
        if (!r.inventory.some((i) => i.id === item.id)) {
          r.inventory.push(item);
          this.emit({ kind: 'item', item });
        }
      },
      hasItem: (id) => r.inventory.some((i) => i.id === id),
      journal: (entry) => {
        if (!r.journal.some((j) => j.id === entry.id)) r.journal.push(entry);
      },
      complete: (message) => {
        // Only complete if this step is still the active one (timers may fire late).
        if (currentStep(r)?.id !== stepId) return;
        this.completeStep(message);
      },
      later: (ms, fn) => (this.quiet ? this.quiet.push(fn) : this.hooks.later(ms, fn)),
      now: () => Date.now(),
    };
  }

  act(slot: Slot, stepId: string, action: unknown) {
    const step = currentStep(this.r);
    if (!step || step.id !== stepId) return;
    step.act(this.r.stepStates[step.id], slot, action, this.ctx(slot));
    this.touch();
  }

  hint(slot: Slot, stepId: string) {
    const step = currentStep(this.r);
    if (!step || step.id !== stepId) return;
    const used = this.r.hintsUsed[step.id] ?? 0;
    if (used >= step.hints.length) return;
    this.r.hintsUsed[step.id] = used + 1;
    this.emit({ kind: 'hint', level: used + 1 });
    this.emit({ kind: 'partner', message: `${this.r.players[slot]?.name ?? 'Your partner'} consulted the crystal ball (hint ${used + 1}).` });
    this.touch();
  }

  findOrb(chapter: number) {
    if (this.r.phase !== 'playing' || chapter !== this.r.chapter || this.r.orbs.includes(chapter)) return;
    this.r.orbs.push(chapter);
    this.unlockMemory(chapter);
    this.touch();
  }

  private unlockMemory(chapter: number) {
    if (this.r.memories.includes(chapter)) return;
    this.r.memories.push(chapter);
    this.emit({ kind: 'memory', chapter });
  }

  private completeStep(message?: string) {
    const r = this.r;
    const step = currentStep(r);
    if (!step) return;
    r.completedSteps.push(step.id);
    this.emit({ kind: 'step-complete', stepId: step.id, message });
    const steps = CHAPTER_STEPS[r.chapter - 1];
    if (r.stepIdx + 1 < steps.length) {
      r.stepIdx++;
      this.enterStep();
    } else {
      r.chaptersCompleted.push(r.chapter);
      this.unlockMemory(r.chapter);
      this.emit({ kind: 'chapter-complete', chapter: r.chapter });
      if (r.chapter === 5) {
        r.phase = 'finale';
        r.chapter = 6;
        r.finaleStartedAt = Date.now() + 1500;
      } else {
        r.chapter++;
        r.stepIdx = 0;
        this.enterStep();
      }
    }
    this.touch();
  }

  replayFinale() {
    if (this.r.phase === 'finale') {
      this.r.finaleStartedAt = Date.now() + 800;
      this.touch();
    }
  }

  /** After loading from disk: clear transient state such as held buttons. */
  revive() {
    for (const p of Object.values(this.r.players)) if (p) p.paused = false;
    for (const [id, s] of Object.entries(this.r.stepStates)) STEP_BY_ID.get(id)?.revive?.(s);
  }

  // ---------- developer mode ----------

  /** Run fn silently, with step timers (like hold-together) firing immediately. */
  quietly(fn: () => void) {
    const outer = this.quiet;
    const queue: (() => void)[] = outer ?? [];
    this.quiet = queue;
    try {
      fn();
      for (let i = 0; i < 100 && queue.length; i++) queue.shift()!();
    } finally {
      this.quiet = outer;
    }
    this.touch();
  }

  /** Forget all progress. 'playing' restarts at chapter 1; 'lobby' goes back to character select. */
  resetProgress(phase: 'playing' | 'lobby') {
    const r = this.r;
    const fresh = newRoomState(r.code);
    Object.assign(r, { ...fresh, code: r.code, createdAt: r.createdAt, players: r.players, phase });
    for (const p of Object.values(r.players)) if (p) p.ready = false;
    if (phase === 'playing') {
      r.startedAt = Date.now();
      this.enterStep();
    }
    this.touch();
  }

  /** Put the current step back to its starting state (before a developer solve). */
  restartStep() {
    const step = currentStep(this.r);
    if (!step) return;
    this.r.stepStates[step.id] = step.init();
    step.enter?.(this.r.stepStates[step.id], this.ctx(null) as any);
  }

  revealHints() {
    const step = currentStep(this.r);
    if (!step) return;
    this.r.hintsUsed[step.id] = step.hints.length;
    this.touch();
  }

  unlockAllMemories() {
    for (let ch = 1; ch <= 5; ch++) if (!this.r.memories.includes(ch)) this.r.memories.push(ch);
    this.touch();
  }

  view(slot: Slot, connected: Record<Slot, boolean>, pz: Personalization): ClientView {
    const r = this.r;
    const step = currentStep(r);
    const hintsUsed = step ? r.hintsUsed[step.id] ?? 0 : 0;
    const players: ClientView['players'] = {};
    for (const s of ['A', 'B'] as const) {
      const p = r.players[s];
      if (p) players[s] = { slot: s, name: p.name, house: p.house, avatar: p.avatar, ready: p.ready, paused: p.paused, connected: connected[s] };
    }
    const chapterSteps = CHAPTER_STEPS[Math.min(r.chapter, 5) - 1];
    return {
      code: r.code,
      you: slot,
      host: 'A',
      players,
      phase: r.phase,
      chapter: r.chapter,
      chaptersCompleted: r.chaptersCompleted,
      steps: chapterSteps.map((s) => ({ id: s.id, title: s.title, done: r.completedSteps.includes(s.id) })),
      step: step
        ? {
            id: step.id,
            title: step.title,
            objective: step.objective[slot],
            data: step.view(r.stepStates[step.id], slot, hintsUsed),
            hints: step.hints.slice(0, hintsUsed),
            hintCount: step.hints.length,
          }
        : null,
      inventory: r.inventory,
      journal: r.journal.filter((j) => !j.for || j.for === slot).map(({ for: f, ...j }) => ({ ...j, private: !!f })),
      memories: r.memories
        .slice()
        .sort((a, b) => a - b)
        .map((ch) => ({ chapter: ch, ...pz.memories[ch - 1] })),
      orbFound: r.orbs.includes(r.chapter),
      finale:
        r.phase === 'finale'
          ? {
              startedAt: r.finaleStartedAt ?? Date.now(),
              speakerName: pz.speakerName,
              lines: pz.lines,
              finalMessage: pz.finalMessage,
              names: finaleNames(r, pz),
              signedBy: pz.yourName !== DEFAULT_PERSONALIZATION.yourName ? pz.yourName : finaleNames(r, pz)[0],
              date: pz.anniversaryDate,
              photo: pz.finalPhoto,
              photoCaption: pz.finalPhotoCaption,
              signature: pz.signature,
              headline: pz.headline,
            }
          : null,
      startedAt: r.startedAt,
      serverNow: Date.now(),
    };
  }
}

export { otherSlot };
