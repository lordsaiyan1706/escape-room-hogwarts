import { describe, expect, it } from 'vitest';
import { attackedSquares, safePath } from '../../shared/chess.ts';
import { Engine, newPlayer, newRoomState, currentStep } from '../../server/game/engine.ts';
import { DEFAULT_PERSONALIZATION } from '../../server/personalization.ts';
import { CIPHER, PASSWORD } from '../../server/game/chapter1.ts';
import { RECIPE, SHELF } from '../../server/game/chapter2.ts';
import { KING_BOARD, KNIGHT_BOARD } from '../../server/game/chapter3.ts';
import { BOOKS, RUNES, RUNE_MESSAGE, SOLUTION } from '../../server/game/chapter4.ts';
import { LEVERS, STAIR_START, STAIR_TARGET } from '../../server/game/chapter5.ts';
import type { Fx, Slot } from '../../shared/protocol.ts';
import { DEV_STEPS, jumpTo, solveCurrentStep } from '../../server/game/solver.ts';

function makeGame() {
  const fx: Fx[] = [];
  const timers: (() => void)[] = [];
  const r = newRoomState('TEST42');
  r.players.A = newPlayer('A', 'ta');
  r.players.B = newPlayer('B', 'tb');
  const e = new Engine(r, { fx: (f) => fx.push(f), later: (_ms, fn) => timers.push(fn) });
  const flush = () => {
    while (timers.length) timers.shift()!();
  };
  const step = () => currentStep(r)!.id;
  const act = (slot: Slot, action: any) => e.act(slot, step(), action);
  const view = (slot: Slot) => e.view(slot, { A: true, B: true }, DEFAULT_PERSONALIZATION);
  return { r, e, fx, flush, step, act, view };
}

/** Solves the current step the way two cooperating players would. */
function solveStep(g: ReturnType<typeof makeGame>) {
  const { step, act, view, flush } = g;
  const id = step();
  switch (id) {
    case 'c1_letter': {
      view('A').step!.data.marks.forEach((_: any, i: number) => act('A', { type: 'find', index: i }));
      act('B', { type: 'search', id: 'tapestry' });
      break;
    }
    case 'c1_password': {
      // Decode A's signs with B's table — using only what the two journals contain.
      const signs = view('A').journal.find((j) => j.id === 'c1-symbols')!.data as string[];
      const table = view('B').journal.find((j) => j.id === 'c1-cipher')!.data as Record<string, string>;
      act('A', { type: 'answer', text: signs.map((s) => table[s]).join('').toLowerCase() });
      break;
    }
    case 'c1_door':
    case 'c5_hands': {
      if (id === 'c1_door') {
        act('A', { type: 'traced' });
        act('B', { type: 'traced' });
      }
      act('A', { type: 'hold', down: true });
      act('B', { type: 'hold', down: true });
      flush();
      break;
    }
    case 'c2_labels': {
      SHELF.forEach((label, pos) => act('A', { type: 'assign', pos, label }));
      act('A', { type: 'check' });
      break;
    }
    case 'c2_brew': {
      for (const s of RECIPE) {
        if (s.kind === 'flame') act('B', { type: 'flame', level: s.level });
        if (s.kind === 'add') act('A', { type: 'add', ingredient: s.ingredient });
        if (s.kind === 'stir') for (let i = 0; i < s.count; i++) act('B', { type: 'stir', dir: s.dir });
      }
      break;
    }
    case 'c3_knight':
    case 'c3_king': {
      const b = id === 'c3_knight' ? KNIGHT_BOARD : KING_BOARD;
      const path = safePath(b.piece, b.start, b.goal, b.black)!;
      for (const sq of path.slice(1)) act(b.mover, { type: 'move', to: sq });
      break;
    }
    case 'c4_search': {
      act('A', { type: 'search', id: 'globe' });
      act('B', { type: 'search', id: 'hollow' });
      act('A', { type: 'use', item: 'key', target: 'chest' });
      act('B', { type: 'use', item: 'lens', target: 'page' });
      break;
    }
    case 'c4_runes': {
      const page = view('A').step!.data.words as string[][];
      const primer = view('B').step!.data.primer.runes as { id: string; letter: string }[];
      const text = page.map((w) => w.map((id) => primer.find((p) => p.id === id)!.letter).join('')).join(' ');
      act('B', { type: 'answer', text });
      break;
    }
    case 'c4_shelf': {
      const order = view('A').step!.data.books.map((b: any) => b.id) as string[];
      for (let i = 0; i < 6; i++) {
        const j = order.indexOf(SOLUTION[i]);
        if (j !== i) {
          act('A', { type: 'swap', i, j });
          [order[i], order[j]] = [order[j], order[i]];
        }
      }
      break;
    }
    case 'c4_word': {
      const books = view('B').step!.data.books as { title: string }[];
      act('B', { type: 'answer', text: books.map((b) => b.title[0]).join('') });
      break;
    }
    case 'c5_stairs': {
      act('B', { type: 'lever', n: 0 });
      act('B', { type: 'lever', n: 1 });
      act('B', { type: 'lever', n: 1 });
      act('B', { type: 'lever', n: 2 });
      break;
    }
    case 'c5_seals': {
      const answers = ['crown', 'phoenix', 'N', 'bond'];
      for (let i = 0; i < 4; i++) {
        const owner: Slot = i < 2 ? 'A' : 'B';
        for (let k = 0; k < 13; k++) {
          const seal = view(owner).step!.data.seals[i];
          if (seal.options[seal.current].id === answers[i]) break;
          act(owner, { type: 'turn', seal: i, dir: 1 });
        }
      }
      act('A', { type: 'press' });
      break;
    }
    default:
      throw new Error('no solver for ' + id);
  }
}

describe('puzzle data', () => {
  it('password decodes from the cipher', () => {
    expect(['crown', 'flame', 'star', 'feather', 'moon', 'flame', 'key'].map((g) => CIPHER[g]).join('')).toBe(PASSWORD);
    expect(new Set(Object.values(CIPHER)).size).toBe(12);
  });
  it('chess boards are solvable and start/goal are safe', () => {
    for (const b of [KNIGHT_BOARD, KING_BOARD]) {
      const att = attackedSquares(b.black);
      expect(att.has(b.start)).toBe(false);
      expect(att.has(b.goal)).toBe(false);
      expect(safePath(b.piece, b.start, b.goal, b.black)).not.toBeNull();
    }
  });
  it('rune alphabet covers the message and is a bijection', () => {
    const letters = Object.values(RUNES);
    expect(new Set(letters).size).toBe(letters.length);
    for (const ch of RUNE_MESSAGE.replace(/ /g, '')) expect(letters).toContain(ch);
  });
  it('shelf clues have exactly one solution, and it spells ALWAYS', () => {
    const ids = BOOKS.map((b) => b.id);
    const perms = (a: string[]): string[][] => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
    const ok = perms(ids).filter((o) => {
      const p = (c: string) => o.indexOf(c);
      return (
        p('gold') === 5 &&
        p('crimson') + 1 === p('white') &&
        p('green') !== 0 && p('green') !== 5 &&
        p('blue') === 0 &&
        Math.abs(p('blue') - p('brown')) === 2 &&
        ((p('green') < p('brown') && p('brown') < p('crimson')) || (p('crimson') < p('brown') && p('brown') < p('green')))
      );
    });
    expect(ok).toEqual([SOLUTION]);
    expect(SOLUTION.map((id) => BOOKS.find((b) => b.id === id)!.title[0]).join('')).toBe('ALWAYS');
  });
  it('staircase target is reached by the hinted levers', () => {
    const d = [...STAIR_START];
    for (const n of [0, 1, 1, 2]) for (const t of LEVERS[n].turns) d[t] = (d[t] + 1) % 4;
    expect(d).toEqual(STAIR_TARGET);
  });
});

describe('full playthrough', () => {
  it('two players can finish every chapter and reach the finale', () => {
    const g = makeGame();
    g.e.setReady('A', true);
    g.e.setReady('B', true);
    expect(g.e.start()).toBe(true);
    let guard = 0;
    while (g.r.phase === 'playing' && guard++ < 50) {
      const before = g.step();
      solveStep(g);
      expect(g.r.completedSteps).toContain(before);
    }
    expect(g.r.phase).toBe('finale');
    expect(g.r.chaptersCompleted).toEqual([1, 2, 3, 4, 5]);
    expect(g.r.memories.sort()).toEqual([1, 2, 3, 4, 5]);
    const v = g.view('B');
    expect(v.finale?.lines[2]).toBe('HAPPY ANNIVERSARY!');
    expect(v.finale?.speakerName).toBe('Harry');
    // players kept the default lobby names: fall back to the Gift Setup names
    expect(v.finale?.names).toEqual([DEFAULT_PERSONALIZATION.yourName, DEFAULT_PERSONALIZATION.partnerName]);
    // names typed in the lobby are the ones celebrated at the end
    g.r.players.A!.name = 'Aurora';
    g.r.players.B!.name = 'Cassian';
    const named = g.view('A').finale!;
    expect(named.names).toEqual(['Aurora', 'Cassian']);
    expect(named.signedBy).toBe('Aurora');
    expect(g.e.view('A', { A: true, B: true }, { ...DEFAULT_PERSONALIZATION, yourName: 'Sam' }).finale!.signedBy).toBe('Sam');
  });

  it('asymmetric views: each player only sees their half', () => {
    const g = makeGame();
    g.e.setReady('A', true);
    g.e.setReady('B', true);
    g.e.start();
    solveStep(g); // c1_letter
    const a = g.view('A');
    const b = g.view('B');
    expect(a.journal.some((j) => j.id === 'c1-cipher')).toBe(false);
    expect(b.journal.some((j) => j.id === 'c1-cipher')).toBe(true);
    expect(b.journal.some((j) => j.id === 'c1-symbols')).toBe(false);
    expect(JSON.stringify(a)).not.toContain(PASSWORD);
    expect(JSON.stringify(b)).not.toContain(PASSWORD);
    // finale content never leaks before the end
    expect(JSON.stringify(a)).not.toContain('HAPPY ANNIVERSARY');
  });

  it('wrong answers give feedback and never lock players out', () => {
    const g = makeGame();
    g.e.setReady('A', true);
    g.e.setReady('B', true);
    g.e.start();
    solveStep(g);
    g.act('A', { type: 'answer', text: 'alohomora' });
    expect(g.fx.some((f) => f.kind === 'fail')).toBe(true);
    expect(g.step()).toBe('c1_password');
    solveStep(g);
    expect(g.step()).toBe('c1_door');
    // holding before tracing does nothing; letting go early does nothing
    g.act('A', { type: 'hold', down: true });
    g.act('B', { type: 'traced' });
    g.act('A', { type: 'traced' });
    g.act('A', { type: 'hold', down: true });
    g.act('B', { type: 'hold', down: true });
    g.act('B', { type: 'hold', down: false });
    g.flush();
    expect(g.step()).toBe('c1_door');
    solveStep(g);
    expect(g.r.chapter).toBe(2);
  });

  it('a wrong brewing move resets the cauldron, and the brew can still be finished', () => {
    const g = makeGame();
    g.e.setReady('A', true);
    g.e.setReady('B', true);
    g.e.start();
    for (let i = 0; i < 4; i++) solveStep(g);
    expect(g.step()).toBe('c2_brew');
    g.act('B', { type: 'flame', level: 1 });
    g.act('A', { type: 'add', ingredient: 'dragon' });
    expect(g.view('A').step!.data.progress).toBe(0);
    solveStep(g);
    expect(g.r.chapter).toBe(3);
  });

  it('only the right player may act on their controls', () => {
    const g = makeGame();
    g.e.setReady('A', true);
    g.e.setReady('B', true);
    g.e.start();
    g.act('B', { type: 'find', index: 0 }); // B has no letter
    expect(g.view('A').step!.data.marks[0].found).toBe(false);
  });
});

describe('developer mode', () => {
  const ready = () => {
    const g = makeGame();
    g.e.setReady('A', true);
    g.e.setReady('B', true);
    g.e.start();
    return g;
  };

  it('jumps to every puzzle with the clues and items from earlier steps', () => {
    for (const target of DEV_STEPS) {
      const g = ready();
      expect(jumpTo(g.e, target.id)).toBe(true);
      expect(g.step()).toBe(target.id);
      expect(g.r.chapter).toBe(target.chapter);
      // then the rest of the game can still be played normally from there
      let guard = 0;
      while (g.r.phase === 'playing' && guard++ < 50) solveStep(g);
      expect(g.r.phase).toBe('finale');
    }
    const g = ready();
    jumpTo(g.e, 'c1_password');
    expect(g.view('A').journal.some((j) => j.id === 'c1-symbols')).toBe(true);
    expect(g.view('B').journal.some((j) => j.id === 'c1-cipher')).toBe(true);
    jumpTo(g.e, 'c5_seals');
    expect(g.r.inventory.map((i) => i.id).sort()).toEqual(['key', 'lens']);
  });

  it('solves each puzzle even after a half-finished attempt, without any messages', () => {
    const g = ready();
    // half-brewed and wrongly-pulled states must not get in the way
    jumpTo(g.e, 'c2_brew');
    g.act('B', { type: 'flame', level: 'high' });
    g.act('A', { type: 'add', ingredient: 'unicorn' });
    g.fx.length = 0;
    expect(solveCurrentStep(g.e)).toBe(true);
    expect(g.fx).toEqual([]);
    jumpTo(g.e, 'c5_stairs');
    g.act('B', { type: 'lever', n: 2 });
    g.act('B', { type: 'lever', n: 0 });
    expect(solveCurrentStep(g.e)).toBe(true);
    expect(g.step()).toBe('c5_seals');
    let guard = 0;
    while (g.r.phase === 'playing' && guard++ < 20) expect(solveCurrentStep(g.e)).toBe(true);
    expect(g.r.phase).toBe('finale');
    expect(g.r.memories.sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it('jumps to the finale, restarts, and goes back to the lobby', () => {
    const g = ready();
    expect(jumpTo(g.e, 'finale')).toBe(true);
    expect(g.r.phase).toBe('finale');
    expect(g.view('A').finale).not.toBeNull();
    expect(jumpTo(g.e, 'c3_king')).toBe(true);
    expect(g.r.phase).toBe('playing');
    g.e.resetProgress('playing');
    expect(g.step()).toBe('c1_letter');
    expect(g.r.journal).toEqual([]);
    g.e.resetProgress('lobby');
    expect(g.r.phase).toBe('lobby');
    expect(g.r.players.A?.ready).toBe(false);
    expect(g.r.players.B?.name).toBe('Second Wizard');
    expect(jumpTo(g.e, 'nonsense')).toBe(false);
  });

  it('reveals all hints and unlocks all memories', () => {
    const g = ready();
    g.e.revealHints();
    expect(g.view('A').step?.hints).toHaveLength(3);
    g.e.unlockAllMemories();
    expect(g.view('B').memories.map((m) => m.chapter)).toEqual([1, 2, 3, 4, 5]);
  });
});
