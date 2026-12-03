import type { House } from '../../shared/protocol';
import { HOUSE_COLORS } from './Bust';

export const HOUSE_INFO: Record<House, { name: string; trait: string }> = {
  gryffindor: { name: 'Gryffindor', trait: 'Courage & daring' },
  ravenclaw: { name: 'Ravenclaw', trait: 'Wit & wisdom' },
  hufflepuff: { name: 'Hufflepuff', trait: 'Loyalty & kindness' },
  slytherin: { name: 'Slytherin', trait: 'Ambition & resolve' },
};

const EMBLEM: Record<House, string> = {
  // simple original emblems: a mane-crowned sun, a wing, a striped face, a coiling S
  gryffindor: 'M50 32 L54 22 L58 33 L67 26 L65 37 L76 36 L69 44 L78 50 L69 56 L76 64 L65 63 L67 74 L58 67 L54 78 L50 68 L46 78 L42 67 L33 74 L35 63 L24 64 L31 56 L22 50 L31 44 L24 36 L35 37 L33 26 L42 33 L46 22 Z',
  ravenclaw: 'M22 64 C34 40 54 26 80 24 C70 32 66 36 64 40 C72 38 76 38 80 40 C70 44 64 48 60 52 C66 52 70 54 74 56 C60 60 46 62 38 70 Z',
  hufflepuff: 'M30 70 C28 46 38 30 50 26 C62 30 72 46 70 70 C62 76 38 76 30 70 Z M44 30 L44 72 M56 30 L56 72',
  slytherin: 'M64 26 C44 22 32 34 40 44 C48 54 64 50 62 62 C60 74 42 76 32 70 L30 76 C46 84 70 80 70 62 C70 46 50 50 46 40 C44 32 56 30 64 34 Z',
};

export function Crest({ house, size = 48 }: { house: House | null; size?: number }) {
  const [c1, c2] = house ? HOUSE_COLORS[house] : ['#2a2f4a', '#8a8fa8'];
  return (
    <svg viewBox="0 0 100 110" width={size} height={size * 1.1} aria-label={house ? HOUSE_INFO[house].name : 'No house yet'} role="img">
      <path d="M10 8 H90 V52 C90 80 70 96 50 106 C30 96 10 80 10 52 Z" fill={c1} stroke="#c9a24a" strokeWidth="3" />
      <path d="M16 14 H84 V52 C84 76 66 90 50 98 C34 90 16 76 16 52 Z" fill="none" stroke={c2} strokeWidth="1.5" opacity="0.7" />
      {house ? (
        <path d={EMBLEM[house]} fill={house === 'hufflepuff' ? c2 : c2} stroke={house === 'hufflepuff' ? c1 : 'none'} strokeWidth="3" />
      ) : (
        <text x="50" y="66" textAnchor="middle" fontSize="38" fill="#8a8fa8" fontFamily="Cinzel">?</text>
      )}
    </svg>
  );
}
