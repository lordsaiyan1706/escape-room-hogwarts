// Hand-drawn SVG glyphs: the Founders' cipher signs, ancient runes and chess pieces.
import type { ReactElement } from 'react';

const CIPHER_PATHS: Record<string, ReactElement> = {
  moon: <path d="M62 12 A38 38 0 1 0 62 88 A46 46 0 0 1 62 12 Z" />,
  star: <path d="M50 8 L61 38 L93 38 L67 57 L77 89 L50 70 L23 89 L33 57 L7 38 L39 38 Z" />,
  owl: (
    <g>
      <path d="M22 20 L34 34 Q50 26 66 34 L78 20 L76 46 Q84 70 66 88 Q50 96 34 88 Q16 70 24 46 Z" />
      <circle cx="38" cy="48" r="9" fill="#0b1330" />
      <circle cx="62" cy="48" r="9" fill="#0b1330" />
      <path d="M46 58 L50 66 L54 58 Z" fill="#0b1330" />
    </g>
  ),
  key: (
    <g>
      <circle cx="28" cy="50" r="17" fill="none" strokeWidth="9" stroke="currentColor" />
      <path d="M44 46 H90 V54 H44 Z M74 54 H82 V70 H74 Z M60 54 H67 V66 H60 Z" />
    </g>
  ),
  flame: <path d="M50 6 C58 26 78 36 76 62 C74 82 62 94 50 94 C36 94 24 82 24 64 C24 48 36 42 38 28 C46 38 46 46 52 50 C56 36 52 22 50 6 Z" />,
  feather: (
    <g>
      <path d="M80 8 C40 14 22 44 24 78 L30 80 C44 52 60 34 80 8 Z" />
      <path d="M26 80 L14 94" stroke="currentColor" strokeWidth="5" />
    </g>
  ),
  crown: <path d="M10 78 L16 28 L34 52 L50 16 L66 52 L84 28 L90 78 Z M12 84 H88 V92 H12 Z" />,
  eye: (
    <g>
      <path d="M4 50 Q50 6 96 50 Q50 94 4 50 Z" />
      <circle cx="50" cy="50" r="17" fill="#0b1330" />
      <circle cx="50" cy="50" r="7" />
    </g>
  ),
  wave: <path d="M4 40 Q17 24 30 40 T56 40 T82 40 T96 36 V48 Q83 36 70 52 T44 52 T18 52 T4 52 Z M4 66 Q17 50 30 66 T56 66 T82 66 T96 62 V74 Q83 62 70 78 T44 78 T18 78 T4 78 Z" />,
  leaf: (
    <g>
      <path d="M14 86 C10 40 40 12 88 12 C88 60 60 90 14 86 Z" />
      <path d="M14 86 L70 30" stroke="#0b1330" strokeWidth="4" />
    </g>
  ),
  sun: (
    <g>
      <circle cx="50" cy="50" r="20" />
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x="47" y="4" width="6" height="16" rx="3" transform={`rotate(${i * 30} 50 50)`} />
      ))}
    </g>
  ),
  hourglass: <path d="M18 8 H82 V16 H76 Q74 40 54 50 Q74 60 76 84 H82 V92 H18 V84 H24 Q26 60 46 50 Q26 40 24 16 H18 Z" />,
};

export const CIPHER_NAMES: Record<string, string> = {
  moon: 'crescent moon', star: 'star', owl: 'owl', key: 'key', flame: 'flame', feather: 'feather',
  crown: 'crown', eye: 'eye', wave: 'waves', leaf: 'leaf', sun: 'sun', hourglass: 'hourglass',
};

export function CipherGlyph({ glyph, size = 40, className = '', title }: { glyph: string; size?: number; className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} fill="currentColor" role="img" aria-label={title ?? CIPHER_NAMES[glyph] ?? glyph}>
      {CIPHER_PATHS[glyph]}
    </svg>
  );
}

// Twenty angular rune shapes. Which shape belongs to which rune id is scrambled so the
// shapes never resemble the letters they stand for.
const RUNE_SHAPES = [
  'M20 5 V55 M20 15 L34 5 M20 15 L6 5',
  'M8 5 V55 M8 5 L30 18 L8 30 L30 43 L8 55',
  'M6 5 V55 M34 5 V55 M6 5 L34 55 M34 5 L6 55',
  'M6 55 V5 L20 22 L34 5 V55',
  'M14 5 V55 M14 12 L32 4 M14 26 L32 18',
  'M6 5 L34 55 M34 5 L6 55',
  'M8 5 V55 M32 5 V55 M8 22 L32 38',
  'M20 5 V55 M8 22 H32',
  'M10 5 V55 M10 30 L30 8 M10 30 L30 52',
  'M12 5 V55 M12 5 L30 20',
  'M6 5 V55 M34 5 V55 M6 5 L34 30 M34 5 L6 30',
  'M20 5 V55 M8 20 L32 40',
  'M20 5 L34 22 L20 40 L6 22 Z M6 55 L20 40 L34 55',
  'M8 55 V5 L30 15 L8 28',
  'M8 55 V5 L30 15 L8 28 L30 55',
  'M10 5 L30 22 L10 38 L30 55',
  'M20 55 V5 M6 18 L20 5 L34 18',
  'M8 55 V5 L32 18 V55',
  'M6 5 L14 55 L20 25 L26 55 L34 5',
  'M20 55 V22 M20 22 L6 5 M20 22 L34 5',
];
// rune id number -> shape index (a hand-made derangement: no shape resembles its letter)
const RUNE_MAP = [0, 15, 12, 18, 8, 17, 3, 19, 1, 14, 6, 0, 13, 5, 2, 16, 9, 4, 11, 7, 10];
const runeShape = (id: string) => RUNE_SHAPES[RUNE_MAP[Number(id.replace(/\D/g, '')) || 1]];

export function Rune({ id, size = 36, className = '', glow = false }: { id: string; size?: number; className?: string; glow?: boolean }) {
  if (id === 'bond')
    return (
      <svg viewBox="0 0 40 60" width={size * 0.67} height={size} className={className} aria-label="the Joining Rune" role="img">
        <g fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round" style={glow ? { filter: 'drop-shadow(0 0 6px currentColor)' } : undefined}>
          <path d="M13 8 L23 30 L13 52 L3 30 Z" />
          <path d="M27 8 L37 30 L27 52 L17 30 Z" />
          <path d="M20 2 V8 M20 52 V58" />
        </g>
      </svg>
    );
  return (
    <svg viewBox="0 0 40 60" width={size * 0.67} height={size} className={className} aria-label="a rune" role="img">
      <path d={runeShape(id)} fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round" style={glow ? { filter: 'drop-shadow(0 0 5px currentColor)' } : undefined} />
    </svg>
  );
}

const PIECE_PATHS: Record<string, string> = {
  P: 'M50 18 a12 12 0 1 1 -0.1 0 Z M38 44 H62 L58 52 C62 62 66 72 70 80 H30 C34 72 38 62 42 52 Z M24 82 H76 V92 H24 Z',
  R: 'M28 14 H38 V22 H46 V14 H54 V22 H62 V14 H72 V32 L66 38 V72 L74 82 H26 L34 72 V38 L28 32 Z M22 84 H78 V93 H22 Z',
  N: 'M30 84 C30 66 40 58 46 50 C36 52 30 56 24 52 C20 46 26 36 36 30 C40 18 50 12 58 10 L60 18 C70 22 76 36 74 54 C72 66 70 74 72 84 Z M22 85 H78 V93 H22 Z',
  B: 'M50 6 a6 6 0 1 1 -0.1 0 Z M50 16 C62 24 66 36 60 48 L54 40 L50 46 C52 50 58 54 58 56 C60 62 58 70 66 80 H34 C42 70 40 62 42 56 C36 48 34 30 50 16 Z M24 82 H76 V92 H24 Z',
  Q: 'M50 6 a5 5 0 1 1 -0.1 0 Z M22 22 a5 5 0 1 1 -0.1 0 Z M78 22 a5 5 0 1 1 -0.1 0 Z M36 14 a5 5 0 1 1 -0.1 0 Z M64 14 a5 5 0 1 1 -0.1 0 Z M22 28 L32 60 L36 20 L46 56 L50 14 L54 56 L64 20 L68 60 L78 28 L70 76 H30 Z M24 80 H76 V92 H24 Z',
  K: 'M47 2 H53 V9 H60 V15 H53 V22 H47 V15 H40 V9 H47 Z M50 24 C64 24 70 34 64 46 L70 50 C78 54 76 72 68 78 H32 C24 72 22 54 30 50 L36 46 C30 34 36 24 50 24 Z M24 82 H76 V92 H24 Z',
};
export const PIECE_NAMES: Record<string, string> = { K: 'King', Q: 'Queen', R: 'Rook', B: 'Bishop', N: 'Knight', P: 'Pawn' };

export function ChessPiece({ type, color, size = 40, className = '' }: { type: string; color: 'white' | 'black'; size?: number; className?: string }) {
  const fill = color === 'white' ? 'url(#pieceWhite)' : 'url(#pieceBlack)';
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} role="img" aria-label={`${color} ${PIECE_NAMES[type]}`}>
      <defs>
        <linearGradient id="pieceWhite" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="1" stopColor="#bfb39a" />
        </linearGradient>
        <linearGradient id="pieceBlack" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4a4f63" />
          <stop offset="1" stopColor="#0d0f18" />
        </linearGradient>
      </defs>
      <path d={PIECE_PATHS[type]} fill={fill} stroke={color === 'white' ? '#6b5a3a' : '#c9a24a'} strokeWidth="2.2" strokeLinejoin="round" />
      {type === 'N' && <circle cx="56" cy="24" r="3" fill={color === 'white' ? '#2b1a0c' : '#f2d78d'} />}
    </svg>
  );
}
