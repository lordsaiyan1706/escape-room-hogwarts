import type { Slot } from '../../shared/protocol.ts';
import { attackedSquares, movesFor, type Piece } from '../../shared/chess.ts';
import type { StepDef } from './types.ts';

interface BoardDef {
  piece: 'N' | 'K';
  start: string;
  goal: string;
  black: Piece[];
  mover: Slot; // who moves (and sees only mist)
}

// Verified solvable: b1 c3 d1 e3 f5 h6 g8 (see tests/unit/puzzles.test.ts)
export const KNIGHT_BOARD: BoardDef = {
  piece: 'N',
  start: 'b1',
  goal: 'g8',
  mover: 'B',
  black: [
    { type: 'R', sq: 'a4' },
    { type: 'B', sq: 'g3' },
    { type: 'N', sq: 'h5' },
    { type: 'P', sq: 'c8' },
    { type: 'P', sq: 'h1' },
    { type: 'Q', sq: 'a8' },
    { type: 'K', sq: 'h2' },
  ],
};
// Verified solvable: e1 e2 f3 g4 g5 f6 f7 e8 d8
export const KING_BOARD: BoardDef = {
  piece: 'K',
  start: 'e1',
  goal: 'd8',
  mover: 'A',
  black: [
    { type: 'R', sq: 'a2' },
    { type: 'B', sq: 'c5' },
    { type: 'N', sq: 'd1' },
    { type: 'P', sq: 'a5' },
    { type: 'R', sq: 'a7' },
    { type: 'N', sq: 'e7' },
    { type: 'B', sq: 'c2' },
  ],
};

interface BoardState {
  pos: string;
  trail: string[];
  captures: number;
  bumps: string[]; // unseen pieces the mover has bumped into (now revealed to them)
}

function boardStep(id: string, title: string, b: BoardDef, objective: Record<Slot, string>, hints: [string, string, string], done: string): StepDef<BoardState> {
  const att = attackedSquares(b.black);
  const occ = new Set(b.black.map((p) => p.sq));
  return {
    id,
    chapter: 3,
    title,
    objective,
    init: () => ({ pos: b.start, trail: [b.start], captures: 0, bumps: [] }),
    view(s, slot, hints) {
      const seer = slot !== b.mover;
      return {
        role: seer ? 'seer' : 'mover',
        piece: b.piece,
        pos: s.pos,
        start: b.start,
        goal: b.goal,
        trail: s.trail,
        captures: s.captures,
        black: seer ? b.black : b.black.filter((p) => s.bumps.includes(p.sq)),
        threats: seer && hints >= 3 ? [...att] : [],
        moves: seer ? [] : movesFor(b.piece, s.pos, new Set()),
      };
    },
    act(s, slot, a, ctx) {
      if (a?.type !== 'move' || slot !== b.mover) return;
      const to = String(a.to);
      if (!movesFor(b.piece, s.pos, new Set()).includes(to)) return;
      if (occ.has(to)) {
        if (!s.bumps.includes(to)) s.bumps.push(to);
        ctx.fx({ kind: 'info', message: 'You bump into something huge and stone-cold in the mist. That square is occupied.', by: slot });
        ctx.fx({ kind: 'sfx', sound: 'thud', by: slot });
        return;
      }
      if (att.has(to)) {
        s.captures++;
        s.pos = b.start;
        s.trail = [b.start];
        ctx.fx({ kind: 'sfx', sound: 'smash', by: slot });
        ctx.fx({ kind: 'fail', message: `A black piece strikes from the mist! Your ${b.piece === 'N' ? 'knight' : 'king'} is hurled back to ${b.start.toUpperCase()}.`, by: slot });
        return;
      }
      s.pos = to;
      s.trail.push(to);
      ctx.fx({ kind: 'sfx', sound: 'step', by: slot });
      if (to === b.goal) ctx.complete(done);
    },
    hints,
  };
}

export const c3Knight = boardStep(
  'c3_knight',
  'Through the Mist',
  KNIGHT_BOARD,
  {
    A: 'You can see every black piece. Your partner’s knight is lost in the mist — guide it to G8 without landing on any square a black piece attacks.',
    B: 'Mist hides the board. Move your knight to the glowing square G8 — but only your partner can see which squares are safe.',
  },
  [
    'A knight moves in an "L": two squares one way, then one square sideways. Player 1 should check, for each possible landing square, whether any black piece could strike it.',
    'Rooks strike along rows and columns, bishops along diagonals, the queen both. Black pawns strike one square diagonally DOWN the board. The path starts by going up to C3, then back DOWN to D1.',
    'A safe route: B1 → C3 → D1 → E3 → F5 → H6 → G8. (Player 1 now also sees every threatened square in red.)',
  ],
  'The knight lands on G8. Across the board, the White Queen inclines her crown: "Well led."',
);

export const c3King = boardStep(
  'c3_king',
  'The King’s Walk',
  KING_BOARD,
  {
    A: 'Now the mist is yours. Walk your king one square at a time to the glowing square D8. Listen to your partner.',
    B: 'Now YOU can see the black pieces. Guide your partner’s king to D8, one square at a time, never onto a threatened square.',
  },
  [
    'A king moves one square in any direction. Player 2: before each step, check whether a black piece attacks that square.',
    'The left side of the board is a trap of rooks and knights. Swing east first — through F3 and G4 — then climb and curve back west along the top.',
    'A safe route: E1 → E2 → F3 → G4 → G5 → F6 → F7 → E8 → D8. (Player 2 now also sees every threatened square in red.)',
  ],
  'The king reaches D8. The black pieces bow and slide aside, revealing a stair carved into the board itself.',
);

export const chapter3 = [c3Knight, c3King];
