// Small chess helpers for the Enchanted Chessboard chapter.
// Squares use algebraic notation: files a-h, ranks 1-8 ("e4").

export type PieceType = 'K' | 'Q' | 'R' | 'B' | 'N' | 'P';
export interface Piece {
  type: PieceType;
  sq: string;
}

export const FILES = 'abcdefgh';

export function toXY(sq: string): [number, number] {
  return [FILES.indexOf(sq[0]), Number(sq[1]) - 1];
}
export function toSq(x: number, y: number): string | null {
  if (x < 0 || x > 7 || y < 0 || y > 7) return null;
  return FILES[x] + String(y + 1);
}

const KNIGHT_D = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
const KING_D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

/** Squares a single white piece may move to (ignoring safety), not landing on occupied squares. */
export function movesFor(type: 'N' | 'K', from: string, occupied: Set<string>): string[] {
  const [x, y] = toXY(from);
  const deltas = type === 'N' ? KNIGHT_D : KING_D;
  const out: string[] = [];
  for (const [dx, dy] of deltas) {
    const s = toSq(x + dx, y + dy);
    if (s && !occupied.has(s)) out.push(s);
  }
  return out;
}

/** All squares attacked by the (black) pieces. Pieces block sliding lines. */
export function attackedSquares(pieces: Piece[]): Set<string> {
  const occ = new Set(pieces.map((p) => p.sq));
  const out = new Set<string>();
  const add = (x: number, y: number) => {
    const s = toSq(x, y);
    if (s) out.add(s);
  };
  for (const p of pieces) {
    const [x, y] = toXY(p.sq);
    if (p.type === 'N') for (const [dx, dy] of KNIGHT_D) add(x + dx, y + dy);
    if (p.type === 'K') for (const [dx, dy] of KING_D) add(x + dx, y + dy);
    if (p.type === 'P') {
      // black pawns attack diagonally toward rank 1
      add(x - 1, y - 1);
      add(x + 1, y - 1);
    }
    const lines: number[][] = [];
    if (p.type === 'R' || p.type === 'Q') lines.push([1, 0], [-1, 0], [0, 1], [0, -1]);
    if (p.type === 'B' || p.type === 'Q') lines.push([1, 1], [1, -1], [-1, 1], [-1, -1]);
    for (const [dx, dy] of lines) {
      let cx = x + dx;
      let cy = y + dy;
      while (toSq(cx, cy)) {
        const s = toSq(cx, cy)!;
        out.add(s);
        if (occ.has(s)) break;
        cx += dx;
        cy += dy;
      }
    }
  }
  return out;
}

/** Shortest safe path for a white piece from start to goal, or null. */
export function safePath(type: 'N' | 'K', start: string, goal: string, pieces: Piece[]): string[] | null {
  const occ = new Set(pieces.map((p) => p.sq));
  const att = attackedSquares(pieces);
  const prev = new Map<string, string | null>([[start, null]]);
  const queue = [start];
  while (queue.length) {
    const cur = queue.shift()!;
    if (cur === goal) {
      const path: string[] = [];
      let c: string | null = cur;
      while (c) {
        path.unshift(c);
        c = prev.get(c) ?? null;
      }
      return path;
    }
    for (const n of movesFor(type, cur, occ)) {
      if (att.has(n) || prev.has(n)) continue;
      prev.set(n, cur);
      queue.push(n);
    }
  }
  return null;
}
