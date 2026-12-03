// Parametric, original character portraits drawn in SVG, with blinking, breathing,
// expressions and a talking mouth. Used for both players' avatars and every guide character.
import { motion } from 'framer-motion';
import { useEffect, useId, useState } from 'react';
import type { AvatarSpec, House } from '../../shared/protocol';
import { useSettings } from '../settings';

export type Expression = 'neutral' | 'smile' | 'warm' | 'stern' | 'surprised' | 'sly';
export type HairStyle = 'short' | 'messy' | 'long' | 'bun' | 'curly' | 'braid' | 'wild' | 'slick' | 'none';

export interface BustSpec {
  skin: string;
  hair: string;
  hairStyle: HairStyle;
  eyes: string;
  beard?: 'long' | 'wild' | 'goatee';
  beardColor?: string;
  glasses?: 'round' | 'oval';
  hat?: 'wizard' | 'crown';
  hatColor?: string;
  robe: string;
  trim: string;
  scarf?: [string, string];
  collar?: 'high' | 'lace' | 'none';
  pearls?: boolean;
  ghost?: boolean;
  marble?: boolean;
  wide?: boolean;
  old?: boolean;
}

export const SKIN = ['#f6dcc4', '#eac2a0', '#d39b74', '#b07650', '#8a5636', '#5e3a24'];
export const HAIR = ['#1a120c', '#3b2414', '#6b3f1f', '#a0622b', '#d6a35a', '#ead9a8', '#8a1f1a'];
export const EYES = ['#5a3a1c', '#2d5a2a', '#2c5c8a', '#6b6f78', '#7a5a14'];
export const HAIR_STYLES: HairStyle[] = ['short', 'messy', 'long', 'bun', 'curly', 'braid'];
export const HOUSE_COLORS: Record<House, [string, string]> = {
  gryffindor: ['#7a1830', '#d4a23a'],
  ravenclaw: ['#1c3a78', '#b8823a'],
  hufflepuff: ['#d8b03a', '#1a1a1a'],
  slytherin: ['#1d5a3a', '#b9c0c8'],
};

export function avatarToBust(a: AvatarSpec, house: House | null): BustSpec {
  const [c1, c2] = house ? HOUSE_COLORS[house] : ['#2a2f4a', '#8a8fa8'];
  return {
    skin: SKIN[a.skin] ?? SKIN[1],
    hair: HAIR[a.hairColor] ?? HAIR[1],
    hairStyle: HAIR_STYLES[a.hair] ?? 'short',
    eyes: EYES[a.eyes] ?? EYES[0],
    glasses: a.glasses ? 'round' : undefined,
    robe: '#14141c',
    trim: c1,
    scarf: [c1, c2],
  };
}

export const NPC: Record<string, BustSpec & { name: string; title: string }> = {
  everhart: {
    name: 'Headmaster Aldous Everhart', title: 'Keeper of the Castle',
    skin: '#ecc9ad', hair: '#e8e4dc', hairStyle: 'long', eyes: '#2c5c8a', beard: 'long', beardColor: '#eeebe4',
    hat: 'wizard', hatColor: '#3b2463', robe: '#3b2463', trim: '#c9a24a', old: true,
  },
  bramble: {
    name: 'Bramble', title: 'Keeper of Keys and Grounds',
    skin: '#dca883', hair: '#2a1a10', hairStyle: 'wild', eyes: '#1a120c', beard: 'wild', beardColor: '#2a1a10',
    robe: '#4a3220', trim: '#6b4a2a', wide: true,
  },
  lady: {
    name: 'The Lady in Violet', title: 'Guardian of the Entrance',
    skin: '#f3d6be', hair: '#8a3a1f', hairStyle: 'bun', eyes: '#2d5a2a', robe: '#5b2a7a', trim: '#d9c7ee', collar: 'lace', pearls: true,
  },
  vane: {
    name: 'Professor Corvinus Vane', title: 'Master of Potions (an echo of him)',
    skin: '#e2cbb6', hair: '#8f949c', hairStyle: 'slick', eyes: '#3a3a3a', beard: 'goatee', beardColor: '#6f747c', robe: '#12301f', trim: '#2f5a3f', collar: 'high',
  },
  queen: {
    name: 'The White Queen', title: 'Sovereign of the Living Board',
    skin: '#f4f1ea', hair: '#e8e2d4', hairStyle: 'none', eyes: '#9aa3b3', hat: 'crown', hatColor: '#f8f3e6', robe: '#e9e3d4', trim: '#c9a24a', marble: true, collar: 'high',
  },
  pennyworth: {
    name: 'Madam Sybil Pennyworth', title: 'Librarian (deceased, still strict)',
    skin: '#dfe8f5', hair: '#cfd8e8', hairStyle: 'bun', eyes: '#6b7c9a', glasses: 'oval', robe: '#5a6a8a', trim: '#aebbd6', ghost: true, collar: 'lace', old: true,
  },
  guide: {
    name: 'Harry', title: '',
    skin: '#f0cfb0', hair: '#1a120c', hairStyle: 'messy', eyes: '#2d6a2a', glasses: 'round', robe: '#111119', trim: '#7a1830', scarf: ['#7a1830', '#d4a23a'],
  },
};

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v + amt * 255)));
  return `rgb(${c(n >> 16)}, ${c((n >> 8) & 255)}, ${c(n & 255)})`;
}

const MOUTHS: Record<Expression, string> = {
  neutral: 'M88 142 Q100 146 112 142',
  smile: 'M86 140 Q100 152 114 140',
  warm: 'M88 141 Q100 149 112 141',
  stern: 'M88 145 Q100 141 112 145',
  surprised: 'M95 143 Q100 152 105 143 Q100 138 95 143',
  sly: 'M88 143 Q102 147 113 139',
};
const BROWS: Record<Expression, [string, string]> = {
  neutral: ['M72 96 Q82 91 92 95', 'M108 95 Q118 91 128 96'],
  smile: ['M72 95 Q82 89 92 94', 'M108 94 Q118 89 128 95'],
  warm: ['M72 96 Q82 92 92 96', 'M108 96 Q118 92 128 96'],
  stern: ['M72 92 Q83 94 93 99', 'M107 99 Q117 94 128 92'],
  surprised: ['M72 90 Q82 84 92 89', 'M108 89 Q118 84 128 90'],
  sly: ['M72 95 Q82 92 92 96', 'M108 92 Q118 87 128 93'],
};

export function Bust({ spec, expression = 'neutral', talking = false, size = 160, className = '', still = false }: { spec: BustSpec; expression?: Expression; talking?: boolean; size?: number; className?: string; still?: boolean }) {
  const uid = useId().replace(/:/g, '');
  const { reducedMotion } = useSettings();
  const animate = !still && !reducedMotion;
  const [blink, setBlink] = useState(false);
  const [mouthOpen, setMouthOpen] = useState(0);

  useEffect(() => {
    if (still) return;
    let t: number;
    const loop = () => {
      t = window.setTimeout(() => {
        setBlink(true);
        window.setTimeout(() => setBlink(false), 130);
        loop();
      }, 2500 + Math.random() * 3500);
    };
    loop();
    return () => clearTimeout(t);
  }, [still]);

  useEffect(() => {
    if (!talking) {
      setMouthOpen(0);
      return;
    }
    const i = window.setInterval(() => setMouthOpen(Math.random() < 0.25 ? 0 : 0.3 + Math.random() * 0.7), 110);
    return () => clearInterval(i);
  }, [talking]);

  const s = spec;
  const skinShadow = shade(s.skin, -0.12);
  const hairDark = shade(s.hair, -0.12);
  const robeLight = shade(s.robe, 0.08);
  const filterStyle = s.ghost ? { opacity: 0.82, filter: 'drop-shadow(0 0 10px rgba(170,200,255,0.8))' } : undefined;

  const hairBack =
    s.hairStyle === 'long' ? <path d="M52 92 Q50 40 100 38 Q150 40 148 92 L156 196 Q100 214 44 196 Z" fill={hairDark} /> :
    s.hairStyle === 'braid' ? <path d="M136 110 Q160 150 146 200 L134 198 Q146 150 126 116 Z" fill={hairDark} /> :
    s.hairStyle === 'curly' ? <g fill={hairDark}>{[60, 76, 124, 140, 52, 148].map((x, i) => <circle key={i} cx={x} cy={i > 3 ? 118 : 96} r="18" />)}</g> :
    s.hairStyle === 'wild' ? <path d="M40 120 Q26 60 70 36 Q100 14 134 34 Q176 60 160 124 Q170 150 150 170 L50 170 Q30 150 40 120 Z" fill={hairDark} /> :
    null;

  const hairFront: Record<HairStyle, JSXish> = {
    short: <path d="M56 98 Q52 50 100 44 Q148 50 144 98 Q138 72 118 66 Q100 76 80 66 Q62 72 56 98 Z" fill={s.hair} />,
    messy: <path d="M54 100 Q48 52 92 42 Q104 30 116 42 Q150 46 146 100 L138 80 L132 92 L126 72 L118 86 L110 68 L102 84 L94 66 L86 84 L78 70 L72 88 L64 76 Z" fill={s.hair} />,
    long: <path d="M54 104 Q50 48 100 42 Q150 48 146 104 Q140 66 100 62 Q74 64 62 80 Q58 90 54 104 Z" fill={s.hair} />,
    bun: (
      <g fill={s.hair}>
        <circle cx="100" cy="34" r="22" />
        <path d="M56 96 Q52 50 100 46 Q148 50 144 96 Q134 66 100 64 Q66 66 56 96 Z" />
      </g>
    ),
    curly: <g fill={s.hair}>{[[66, 66], [82, 54], [100, 50], [118, 54], [134, 66], [58, 84], [142, 84]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="15" />)}</g>,
    braid: <path d="M56 98 Q52 50 100 44 Q148 50 144 98 Q136 70 112 64 Q84 72 66 76 Q60 84 56 98 Z" fill={s.hair} />,
    wild: <path d="M50 104 Q44 50 98 38 Q154 44 150 104 L142 86 L136 98 L128 78 L116 90 L104 74 L92 90 L80 76 L70 94 L62 82 Z" fill={s.hair} />,
    slick: <path d="M56 100 Q54 50 100 46 Q146 50 144 100 L140 116 Q138 80 122 66 Q96 60 72 70 Q60 82 60 116 Z" fill={s.hair} />,
    none: null,
  };

  const mouthPath = MOUTHS[expression];
  const [browL, browR] = BROWS[expression];
  const eyeRy = blink ? 0.6 : expression === 'surprised' ? 7 : expression === 'smile' ? 5 : 6;

  return (
    <motion.svg
      viewBox="0 0 200 240"
      width={size}
      height={size * 1.2}
      className={className}
      style={filterStyle}
      animate={animate ? { y: [0, -2.5, 0] } : undefined}
      transition={animate ? { duration: 4.2, repeat: Infinity, ease: 'easeInOut' } : undefined}
      aria-hidden
    >
      <defs>
        <radialGradient id={`face${uid}`} cx="45%" cy="40%" r="65%">
          <stop offset="0" stopColor={shade(s.skin, 0.05)} />
          <stop offset="1" stopColor={skinShadow} />
        </radialGradient>
        <linearGradient id={`robe${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={robeLight} />
          <stop offset="1" stopColor={shade(s.robe, -0.1)} />
        </linearGradient>
      </defs>
      {hairBack}
      {/* shoulders & robe */}
      <path d={s.wide ? 'M8 240 Q14 176 64 166 Q100 186 136 166 Q186 176 192 240 Z' : 'M24 240 Q30 182 72 170 Q100 186 128 170 Q170 182 176 240 Z'} fill={`url(#robe${uid})`} />
      <path d="M72 170 L100 214 L128 170" fill="none" stroke={s.trim} strokeWidth="4" />
      {s.collar === 'high' && <path d="M64 166 Q100 196 136 166 L132 150 Q100 176 68 150 Z" fill={shade(s.robe, 0.05)} stroke={s.trim} strokeWidth="1.5" />}
      {s.collar === 'lace' && <path d="M70 164 Q85 178 100 172 Q115 178 130 164 Q120 186 100 184 Q80 186 70 164 Z" fill="#f4efe6" opacity="0.9" />}
      {s.pearls && <g fill="#fbf6ee">{Array.from({ length: 9 }, (_, i) => <circle key={i} cx={78 + i * 5.5} cy={180 + Math.sin((i / 8) * Math.PI) * 8} r="2.6" />)}</g>}
      {s.scarf && (
        <g>
          <path d="M66 162 Q100 186 134 162 L138 178 Q100 202 62 178 Z" fill={s.scarf[0]} />
          {[0, 1, 2].map((i) => <path key={i} d={`M${72 + i * 22} ${170 + (i === 1 ? 10 : 6)} l8 2 l-2 10 l-8 -2 z`} fill={s.scarf![1]} />)}
          <path d="M120 176 L128 232 L144 230 L134 172 Z" fill={s.scarf[0]} />
          <path d="M122 190 L138 188 M124 204 L140 202 M126 218 L142 216" stroke={s.scarf[1]} strokeWidth="5" />
        </g>
      )}
      {/* neck, ears, head */}
      <path d="M86 150 L86 172 Q100 180 114 172 L114 150 Z" fill={skinShadow} />
      <ellipse cx="55" cy="112" rx="7" ry="11" fill={skinShadow} />
      <ellipse cx="145" cy="112" rx="7" ry="11" fill={skinShadow} />
      <ellipse cx="100" cy="108" rx="45" ry="52" fill={`url(#face${uid})`} />
      {s.marble && <path d="M70 80 Q90 100 84 130 M120 70 Q112 96 130 120" stroke="#cfc8b8" strokeWidth="1" fill="none" opacity="0.7" />}
      {s.old && <path d="M70 84 Q80 81 88 84 M112 84 Q120 81 130 84 M80 130 Q76 136 80 142 M120 130 Q124 136 120 142" stroke={skinShadow} strokeWidth="1.5" fill="none" />}
      {/* eyes */}
      {[80, 120].map((cx) => (
        <g key={cx}>
          <ellipse cx={cx} cy="108" rx="9" ry={eyeRy} fill="#fbf7f0" />
          {!blink && (
            <>
              <circle cx={cx + 0.5} cy="108.5" r="4.6" fill={s.eyes} />
              <circle cx={cx + 0.5} cy="108.5" r="2.2" fill="#0a0806" />
              <circle cx={cx + 2} cy="106.5" r="1.2" fill="#fff" />
            </>
          )}
          <path d={`M${cx - 10} ${108 - eyeRy + 0.5} Q${cx} ${108 - eyeRy - 3} ${cx + 10} ${108 - eyeRy + 0.5}`} stroke={shade(s.skin, -0.35)} strokeWidth="1.6" fill="none" />
        </g>
      ))}
      <path d={browL} stroke={s.hairStyle === 'none' ? shade(s.skin, -0.25) : hairDark} strokeWidth="3.6" strokeLinecap="round" fill="none" />
      <path d={browR} stroke={s.hairStyle === 'none' ? shade(s.skin, -0.25) : hairDark} strokeWidth="3.6" strokeLinecap="round" fill="none" />
      {/* nose & cheeks */}
      <path d="M100 112 Q96 124 98 128 Q101 130 104 128" stroke={shade(s.skin, -0.25)} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      {(expression === 'smile' || expression === 'warm') && !s.marble && !s.ghost && (
        <g fill="#e0806a" opacity="0.25">
          <ellipse cx="74" cy="126" rx="9" ry="5" />
          <ellipse cx="126" cy="126" rx="9" ry="5" />
        </g>
      )}
      {/* beard (under the mouth) */}
      {s.beard === 'long' && <path d="M58 118 Q60 150 72 170 Q88 214 100 236 Q112 214 128 170 Q140 150 142 118 Q132 150 112 148 Q100 156 88 148 Q68 150 58 118 Z" fill={s.beardColor} />}
      {s.beard === 'wild' && <path d="M52 110 Q50 160 74 184 Q100 206 126 184 Q150 160 148 110 Q140 146 116 146 Q100 154 84 146 Q60 146 52 110 Z" fill={s.beardColor} />}
      {s.beard === 'goatee' && <path d="M90 150 Q100 172 110 150 Q100 156 90 150 Z" fill={s.beardColor} />}
      {(s.beard === 'long' || s.beard === 'wild') && <path d="M80 138 Q100 132 120 138 Q110 142 100 140 Q90 142 80 138 Z" fill={shade(s.beardColor!, -0.05)} />}
      {/* mouth */}
      {talking && mouthOpen > 0 ? (
        <ellipse cx="100" cy="144" rx={7 + mouthOpen * 3} ry={1.5 + mouthOpen * 5} fill="#4a1a14" />
      ) : (
        <path d={mouthPath} stroke="#7a3a2c" strokeWidth="2.6" fill={expression === 'surprised' ? '#4a1a14' : 'none'} strokeLinecap="round" />
      )}
      {hairFront[s.hairStyle]}
      {s.glasses === 'round' && (
        <g fill="rgba(220,235,255,0.12)" stroke="#2a2520" strokeWidth="2.4">
          <circle cx="80" cy="108" r="13" />
          <circle cx="120" cy="108" r="13" />
          <path d="M93 107 Q100 103 107 107 M67 106 L56 102 M133 106 L144 102" fill="none" />
        </g>
      )}
      {s.glasses === 'oval' && (
        <g fill="rgba(220,235,255,0.15)" stroke="#9aa8c4" strokeWidth="1.8">
          <ellipse cx="80" cy="110" rx="12" ry="8" />
          <ellipse cx="120" cy="110" rx="12" ry="8" />
          <path d="M92 110 L108 110" />
          <path d="M68 112 Q60 150 72 172" fill="none" strokeDasharray="1 3" />
        </g>
      )}
      {s.hat === 'wizard' && (
        <g>
          <path d="M40 74 Q100 54 160 74 Q150 84 100 80 Q50 84 40 74 Z" fill={shade(s.hatColor!, -0.08)} />
          <path d="M58 70 Q76 40 92 22 Q110 0 140 -10 Q120 10 124 30 Q134 54 142 70 Q100 60 58 70 Z" fill={s.hatColor} />
          {[[84, 50], [112, 34], [120, 58]].map(([x, y], i) => <path key={i} d={`M${x} ${y - 4} L${x + 1.5} ${y - 1} L${x + 4} ${y} L${x + 1.5} ${y + 1} L${x} ${y + 4} L${x - 1.5} ${y + 1} L${x - 4} ${y} L${x - 1.5} ${y - 1} Z`} fill="#f2d78d" />)}
        </g>
      )}
      {s.hat === 'crown' && (
        <g>
          <path d="M60 66 L66 26 L82 50 L100 14 L118 50 L134 26 L140 66 Z" fill={s.hatColor} stroke="#c9a24a" strokeWidth="2" />
          <circle cx="100" cy="14" r="5" fill="#f2d78d" />
          <circle cx="100" cy="48" r="5" fill="#9ec8ff" />
        </g>
      )}
    </motion.svg>
  );
}

type JSXish = React.ReactNode;

export function PlayerAvatar({ avatar, house, size = 72, expression = 'smile', still }: { avatar: AvatarSpec; house: House | null; size?: number; expression?: Expression; still?: boolean }) {
  return <Bust spec={avatarToBust(avatar, house)} size={size} expression={expression} still={still} />;
}
