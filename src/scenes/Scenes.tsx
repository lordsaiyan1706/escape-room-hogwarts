// Original illustrated backdrops for every location in the castle.
import { useMemo } from 'react';
import { Particles } from '../ui/Particles';
import { FloatingCandles, NightSky, seeded, Torch, TorchDefs, Vignette } from './common';

const STONE = (
  <pattern id="stoneWall" width="160" height="80" patternUnits="userSpaceOnUse">
    <rect width="160" height="80" fill="#2a2a33" />
    <path d="M0 40 H160 M80 0 V40 M40 40 V80 M120 40 V80" stroke="#17171d" strokeWidth="4" />
    <rect x="4" y="4" width="72" height="32" fill="#30303a" opacity="0.5" />
    <rect x="44" y="44" width="72" height="32" fill="#25252d" opacity="0.6" />
  </pattern>
);

/** The torchlit corridor (Chapter 1). Element positions match the search hotspots. */
export function CorridorArt() {
  return (
    <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        {STONE}
        <linearGradient id="corFloor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d1b22" />
          <stop offset="1" stopColor="#0a090d" />
        </linearGradient>
        <radialGradient id="corEnd" cx="50%" cy="45%" r="35%">
          <stop offset="0" stopColor="rgba(255,200,120,0.35)" />
          <stop offset="1" stopColor="rgba(0,0,0,0)" />
        </radialGradient>
        <linearGradient id="tap" x1="0" x2="1">
          <stop offset="0" stopColor="#3a1830" />
          <stop offset="0.5" stopColor="#5a2a4a" />
          <stop offset="1" stopColor="#3a1830" />
        </linearGradient>
      </defs>
      <TorchDefs />
      <rect width="1600" height="1000" fill="url(#stoneWall)" />
      {/* receding vaulted corridor */}
      {[0, 1, 2, 3, 4].map((i) => {
        const s = 1 - i * 0.17;
        const w = 900 * s;
        const h = 760 * s;
        const x = 800 - w / 2;
        const y = 470 - h * 0.62;
        return <path key={i} d={`M${x} ${y + h} V${y + h * 0.35} Q${800} ${y - h * 0.12} ${x + w} ${y + h * 0.35} V${y + h}`} fill="none" stroke="#111116" strokeWidth={40 * s} opacity={0.9 - i * 0.1} />;
      })}
      <ellipse cx="800" cy="440" rx="260" ry="200" fill="url(#corEnd)" />
      <path d="M0 760 L520 560 H1080 L1600 760 V1000 H0 Z" fill="url(#corFloor)" />
      {/* red carpet runner */}
      <path d="M700 560 H900 L1120 1000 H480 Z" fill="#4e0d1d" opacity="0.8" />
      <path d="M720 560 H880 L1080 1000 H520 Z" fill="none" stroke="#c9a24a" strokeOpacity="0.35" strokeWidth="4" />
      {/* window, top right */}
      <g transform="translate(1440 260)">
        <path d="M-80 140 V-60 Q0 -150 80 -60 V140 Z" fill="#0b1330" />
        <circle cx="30" cy="-40" r="22" fill="#f3e7c4" opacity="0.8" />
        <path d="M-80 140 V-60 Q0 -150 80 -60 V140 Z M0 -105 V140 M-80 30 H80" fill="none" stroke="#1a1a22" strokeWidth="12" />
        <path d="M-120 160 L-30 420 L60 420 L120 160 Z" fill="rgba(200,215,255,0.05)" />
      </g>
      {/* portrait of a sleeping wizard */}
      <g transform="translate(528 340)">
        <rect x="-110" y="-140" width="220" height="280" fill="#8a6a2a" />
        <rect x="-95" y="-125" width="190" height="250" fill="#2a3a2a" />
        <circle cx="0" cy="-20" r="50" fill="#d9b08c" />
        <path d="M-50 -30 Q0 -110 50 -30 L44 -50 Q0 -100 -44 -50 Z" fill="#3a2a5a" />
        <path d="M-60 -40 L0 -150 L50 -40 Z" fill="#3a2a5a" />
        <path d="M-30 -20 q8 5 16 0 M14 -20 q8 5 16 0" stroke="#3a2010" strokeWidth="3" fill="none" />
        <path d="M-40 10 Q0 90 40 10 Q0 40 -40 10 Z" fill="#e8e4dc" />
        <path d="M-90 125 Q0 40 90 125 Z" fill="#3a2a5a" />
        <text x="50" y="-70" fill="#f2d78d" fontSize="24" fontFamily="serif" opacity="0.6">z</text>
        <text x="66" y="-92" fill="#f2d78d" fontSize="18" fontFamily="serif" opacity="0.45">z</text>
      </g>
      {/* torches */}
      <Torch x={832} y={300} scale={1.3} />
      <Torch x={300} y={360} scale={1.1} />
      <Torch x={1290} y={330} scale={1.1} />
      {/* tapestry of a unicorn */}
      <g transform="translate(1152 460)" className="anim-sway">
        <rect x="-110" y="-230" width="220" height="400" fill="url(#tap)" />
        <rect x="-96" y="-216" width="192" height="372" fill="none" stroke="#c9a24a" strokeWidth="5" />
        <path d="M-50 60 Q-60 -10 -10 -30 L20 -60 L26 -24 Q60 -10 50 40 L50 90 L38 90 L36 50 L-30 54 L-34 92 L-46 92 Z" fill="#efe6d4" />
        <path d="M22 -60 L44 -110" stroke="#f2d78d" strokeWidth="5" />
        <path d="M-80 120 Q-40 100 0 120 T80 120" stroke="#3a7a3a" strokeWidth="10" fill="none" />
        <path d="M-110 170 L-90 190 L-70 170 L-50 190 L-30 170 L-10 190 L10 170 L30 190 L50 170 L70 190 L90 170 L110 190" stroke="#c9a24a" strokeWidth="4" fill="none" />
      </g>
      {/* suit of armour */}
      <g transform="translate(208 580)">
        <ellipse cx="0" cy="250" rx="70" ry="14" fill="#000" opacity="0.5" />
        <path d="M-26 -170 Q0 -210 26 -170 L30 -110 H-30 Z" fill="#8a8f9c" />
        <rect x="-18" y="-150" width="36" height="8" fill="#1a1a22" />
        <path d="M-60 -100 H60 L50 30 H-50 Z" fill="#a0a6b4" />
        <path d="M-50 30 H50 L40 70 H-40 Z" fill="#7a808c" />
        <path d="M-40 70 L-34 240 H-10 L-6 70 M6 70 L10 240 H34 L40 70" fill="#8a8f9c" />
        <path d="M-60 -100 L-90 40 L-74 44 L-50 -60 M60 -100 L90 40 L74 44 L50 -60" fill="#9aa0ad" />
        <path d="M84 40 L84 -240" stroke="#6b6f7a" strokeWidth="8" />
        <path d="M84 -240 L70 -200 L98 -200 Z" fill="#aeb4c2" />
      </g>
      {/* loose flagstone */}
      <path d="M660 820 L780 812 L800 866 L672 874 Z" fill="#26242c" stroke="#3a3842" strokeWidth="4" />
      <path d="M672 874 L800 866" stroke="#05050a" strokeWidth="5" />
    </svg>
  );
}

function Corridor() {
  return (
    <>
      <CorridorArt />
      <Particles kind="dust" />
      <Vignette />
    </>
  );
}

function Entrance() {
  return (
    <div className="absolute inset-0">
      <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          {STONE}
          <linearGradient id="oak" x1="0" x2="1">
            <stop offset="0" stopColor="#3a2414" />
            <stop offset="0.5" stopColor="#5a3a20" />
            <stop offset="1" stopColor="#2a180c" />
          </linearGradient>
        </defs>
        <TorchDefs />
        <rect width="1600" height="1000" fill="url(#stoneWall)" />
        <path d="M420 1000 V420 Q800 40 1180 420 V1000 Z" fill="#0d0c10" />
        <path d="M460 1000 V430 Q800 90 1140 430 V1000 Z" fill="url(#oak)" />
        {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${500 + i * 100} 1000 V${300 - Math.sin(((i + 0.5) / 7) * Math.PI) * 60 + 120}`} stroke="#1f1208" strokeWidth="6" />)}
        {[520, 720, 900].map((y) => <rect key={y} x="460" y={y} width="680" height="26" fill="#2a2a30" stroke="#6b6f7a" strokeWidth="3" />)}
        {[520, 720, 900].flatMap((y) => [500, 640, 800, 960, 1100].map((x) => <circle key={`${x}${y}`} cx={x} cy={y + 13} r="7" fill="#8a8f9c" />))}
        <path d="M800 1000 V250" stroke="#0d0805" strokeWidth="8" />
        <circle cx="720" cy="620" r="34" fill="#c8d2e4" stroke="#6b6f7a" strokeWidth="5" />
        <path d="M720 604 v24" stroke="#1a1a22" strokeWidth="8" strokeLinecap="round" />
        <circle cx="880" cy="620" r="34" fill="#d8b25c" stroke="#8a6a2a" strokeWidth="5" />
        <path d="M880 604 v24" stroke="#1a1a22" strokeWidth="8" strokeLinecap="round" />
        <Torch x={330} y={420} scale={1.4} />
        <Torch x={1270} y={420} scale={1.4} />
        <path d="M0 960 H1600 V1000 H0 Z" fill="#0a090d" />
      </svg>
      <Particles kind="dust" density={0.7} />
      <Vignette />
    </div>
  );
}

function Potions() {
  const jars = useMemo(() => {
    const r = seeded(5);
    const colors = ['#3a7a3a', '#7a3a7a', '#3a5a9a', '#9a7a2a', '#7a1a1a', '#2a8a7a', '#c0c8d8'];
    return Array.from({ length: 48 }, (_, i) => ({ row: Math.floor(i / 12), x: (i % 12) * 130 + 30 + r() * 30, h: 40 + r() * 50, w: 26 + r() * 26, c: colors[Math.floor(r() * colors.length)], glow: r() < 0.25 }));
  }, []);
  return (
    <div className="absolute inset-0">
      <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          {STONE}
          <radialGradient id="greenGlow" cx="50%" cy="70%" r="60%">
            <stop offset="0" stopColor="rgba(80,200,120,0.28)" />
            <stop offset="1" stopColor="rgba(0,0,0,0)" />
          </radialGradient>
        </defs>
        <TorchDefs />
        <rect width="1600" height="1000" fill="url(#stoneWall)" />
        <rect width="1600" height="1000" fill="rgba(10,30,20,0.45)" />
        {/* shelves */}
        {[0, 1, 2, 3].map((row) => (
          <g key={row}>
            <rect x="0" y={180 + row * 150} width="1600" height="16" fill="#3a2414" />
            {jars
              .filter((j) => j.row === row)
              .map((j, i) => (
                <g key={i}>
                  {j.glow && <circle cx={j.x + j.w / 2} cy={180 + row * 150 - j.h / 2} r={j.w * 1.4} fill={j.c} opacity="0.18" className="anim-pulse" />}
                  <rect x={j.x} y={180 + row * 150 - j.h} width={j.w} height={j.h} rx="6" fill={j.c} opacity="0.7" />
                  <rect x={j.x + j.w * 0.2} y={180 + row * 150 - j.h - 10} width={j.w * 0.6} height="12" fill="#6b4a2a" />
                  <rect x={j.x + 4} y={180 + row * 150 - j.h + 6} width="4" height={j.h - 12} fill="#fff" opacity="0.18" />
                </g>
              ))}
          </g>
        ))}
        {/* hanging herbs */}
        {[120, 420, 1180, 1480].map((x, i) => (
          <g key={x} className="anim-sway" style={{ animationDelay: `${i}s` }}>
            <path d={`M${x} 0 V70`} stroke="#4a3a2a" strokeWidth="3" />
            <path d={`M${x} 70 q-20 40 -8 90 M${x} 70 q0 50 4 96 M${x} 70 q22 40 10 88`} stroke="#3a5a2a" strokeWidth="8" fill="none" strokeLinecap="round" />
          </g>
        ))}
        <rect x="0" y="820" width="1600" height="180" fill="#0e0d10" />
        <ellipse cx="800" cy="900" rx="700" ry="140" fill="url(#greenGlow)" />
        <Torch x={60} y={600} scale={1.2} />
        <Torch x={1540} y={600} scale={1.2} />
      </svg>
      <Particles kind="mist" />
      <Particles kind="sparkles" density={0.4} />
      <Vignette strength={0.9} />
    </div>
  );
}

function Chess() {
  return (
    <div className="absolute inset-0">
      <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <linearGradient id="hall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#05060c" />
            <stop offset="1" stopColor="#15182a" />
          </linearGradient>
        </defs>
        <TorchDefs />
        <rect width="1600" height="1000" fill="url(#hall)" />
        {/* giant checkered floor in perspective */}
        {Array.from({ length: 10 }, (_, r) =>
          Array.from({ length: 14 }, (_, c) => {
            const y0 = 520 + Math.pow(r / 10, 1.6) * 480;
            const y1 = 520 + Math.pow((r + 1) / 10, 1.6) * 480;
            const sx = (y: number) => 0.3 + ((y - 520) / 480) * 1.4;
            const x = (cc: number, y: number) => 800 + (cc - 7) * 110 * sx(y);
            return <path key={`${r}-${c}`} d={`M${x(c, y0)} ${y0} L${x(c + 1, y0)} ${y0} L${x(c + 1, y1)} ${y1} L${x(c, y1)} ${y1} Z`} fill={(r + c) % 2 ? '#c9c0ac' : '#1d1f2a'} opacity={0.25 + (r / 10) * 0.6} />;
          }),
        )}
        {/* pillars */}
        {[140, 420, 1180, 1460].map((x, i) => (
          <g key={x}>
            <rect x={x - 50} y="0" width="100" height="900" fill="#14161f" />
            <rect x={x - 50} y="0" width="18" height="900" fill="#1f2230" />
            <Torch x={x} y={420} scale={i % 3 ? 1 : 1.2} />
          </g>
        ))}
        {/* distant giant pieces silhouettes */}
        {[[620, 'K'], [980, 'Q'], [760, 'R'], [860, 'N']].map(([x, t], i) => (
          <path key={i} d={t === 'R' ? `M${Number(x) - 26} 520 V440 H${Number(x) + 26} V520 Z` : `M${Number(x) - 22} 520 Q${x} 380 ${Number(x) + 22} 520 Z`} fill="#0a0b12" opacity="0.8" />
        ))}
      </svg>
      <Particles kind="mist" density={1.2} />
      <Vignette strength={0.9} />
    </div>
  );
}

function Library() {
  const shelves = useMemo(() => {
    const r = seeded(9);
    const colors = ['#5a1a1a', '#1f3a5a', '#2a4a2a', '#6b4423', '#3a2a4a', '#7a5a2a', '#141420'];
    return Array.from({ length: 4 }, (_, col) =>
      Array.from({ length: 7 }, (_, row) => {
        const books = [];
        let x = 0;
        while (x < 230) {
          const w = 10 + r() * 14;
          books.push({ x, w, h: 60 + r() * 30, c: colors[Math.floor(r() * colors.length)] });
          x += w + 2;
        }
        return { col, row, books };
      }),
    ).flat();
  }, []);
  return (
    <div className="absolute inset-0">
      <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <linearGradient id="libBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0d0a08" />
            <stop offset="1" stopColor="#1e140c" />
          </linearGradient>
        </defs>
        <rect width="1600" height="1000" fill="url(#libBg)" />
        {shelves.map((s, i) => {
          const baseX = [40, 330, 1030, 1320][s.col];
          const y = 120 + s.row * 120;
          return (
            <g key={i} opacity={s.col === 1 || s.col === 2 ? 0.75 : 1}>
              {s.books.map((b, j) => <rect key={j} x={baseX + b.x} y={y - b.h} width={b.w} height={b.h} fill={b.c} />)}
              <rect x={baseX - 10} y={y} width="260" height="12" fill="#3a2414" />
            </g>
          );
        })}
        {[30, 320, 570, 1020, 1310, 1570].map((x) => <rect key={x} x={x} y="0" width="16" height="1000" fill="#2a180c" />)}
        {/* central arch window with moonlight */}
        <path d="M640 900 V260 Q800 60 960 260 V900 Z" fill="#0b1330" />
        <path d="M640 900 V260 Q800 60 960 260 V900 Z M800 120 V900 M640 480 H960" fill="none" stroke="#2a180c" strokeWidth="14" />
        <path d="M640 900 L520 1000 H1080 L960 900 Z" fill="rgba(200,215,255,0.06)" />
        {/* floating open book */}
        <g className="anim-float" style={{ transformOrigin: '800px 600px' }}>
          <path d="M720 600 Q760 580 800 600 Q840 580 880 600 L880 640 Q840 620 800 640 Q760 620 720 640 Z" fill="#efe0bd" />
          <path d="M800 600 V640" stroke="#8a6a3a" strokeWidth="2" />
        </g>
        <rect x="0" y="900" width="1600" height="100" fill="#120a05" />
      </svg>
      <FloatingCandles count={20} seed={8} maxY={40} />
      <Particles kind="dust" density={1.2} />
      <Vignette />
    </div>
  );
}

function Stairs() {
  return (
    <div className="absolute inset-0">
      <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <linearGradient id="stairBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0a0c18" />
            <stop offset="1" stopColor="#050509" />
          </linearGradient>
        </defs>
        <TorchDefs />
        <rect width="1600" height="1000" fill="url(#stairBg)" />
        {/* tiers of portraits and floating staircases */}
        {[0, 1, 2, 3].map((i) => (
          <g key={i} opacity={0.4 + i * 0.15}>
            <rect x="0" y={160 + i * 220} width="1600" height="14" fill="#2a2430" />
            {Array.from({ length: 8 }, (_, k) => <rect key={k} x={60 + k * 200 + (i % 2) * 90} y={40 + i * 220} width="70" height="90" fill="#3a2a1a" stroke="#8a6a2a" strokeWidth="4" />)}
          </g>
        ))}
        {[[400, 300, -20], [900, 520, 15], [1200, 260, -35], [600, 720, 25]].map(([x, y, rot], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`} className="anim-float" style={{ animationDelay: `${i}s` }}>
            <path d="M-160 20 H160 V40 H-160 Z" fill="#5a4a3a" />
            {Array.from({ length: 8 }, (_, k) => <rect key={k} x={-160 + k * 40} y={20 - k * 6} width="40" height={6 + k * 6} fill="#6b5a46" stroke="#2a1f14" />)}
          </g>
        ))}
        <Torch x={160} y={520} scale={1.2} />
        <Torch x={1440} y={520} scale={1.2} />
      </svg>
      <Particles kind="dust" />
      <Vignette strength={0.9} />
    </div>
  );
}

function Chamber() {
  return (
    <div className="absolute inset-0">
      <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <radialGradient id="chamberGlow" cx="50%" cy="45%" r="50%">
            <stop offset="0" stopColor="rgba(120,170,255,0.3)" />
            <stop offset="1" stopColor="rgba(0,0,0,0)" />
          </radialGradient>
          <linearGradient id="cave" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#04050b" />
            <stop offset="1" stopColor="#0d1024" />
          </linearGradient>
        </defs>
        <rect width="1600" height="1000" fill="url(#cave)" />
        <path d="M0 0 H1600 V160 Q1400 260 1200 180 Q1000 120 800 170 Q600 120 400 190 Q200 260 0 160 Z" fill="#020309" />
        <circle cx="800" cy="440" r="330" fill="url(#chamberGlow)" />
        {/* the round door */}
        <circle cx="800" cy="440" r="270" fill="#141826" stroke="#3a4260" strokeWidth="16" />
        <circle cx="800" cy="440" r="230" fill="none" stroke="#6a7aa8" strokeWidth="2" strokeDasharray="10 14" className="anim-spin-slow" />
        {Array.from({ length: 16 }, (_, i) => {
          const a = (i / 16) * Math.PI * 2;
          return <path key={i} d={`M${800 + Math.cos(a) * 200} ${440 + Math.sin(a) * 200} l6 -14 l6 14 z`} fill="#9ec8ff" opacity="0.5" className="anim-twinkle" style={{ animationDelay: `${i * 0.3}s` }} />;
        })}
        <path d="M770 380 L800 440 L770 500 L740 440 Z M830 380 L860 440 L830 500 L800 440 Z" fill="none" stroke="#9ec8ff" strokeWidth="5" className="anim-pulse" />
        {/* reflecting pool */}
        <path d="M0 820 Q800 760 1600 820 V1000 H0 Z" fill="#070a18" />
        <ellipse cx="800" cy="880" rx="420" ry="40" fill="rgba(120,170,255,0.12)" />
        {/* stalagmites */}
        {[80, 260, 1340, 1520].map((x, i) => <path key={x} d={`M${x - 60} 1000 L${x} ${560 + i * 30} L${x + 60} 1000 Z`} fill="#06070f" />)}
      </svg>
      <Particles kind="runes" />
      <Particles kind="dust" density={0.6} />
      <Vignette strength={0.85} />
    </div>
  );
}

export function GreatHall() {
  return (
    <div className="absolute inset-0">
      <NightSky moon={false} />
      <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <g key={i} className="anim-sway" style={{ animationDelay: `${i * 0.7}s` }}>
            <path d={`M${200 + i * 380} 120 h120 v300 l-60 -40 l-60 40 z`} fill={['#7a1830', '#1c3a78', '#c9a227', '#1d5a3a'][i]} stroke="#c9a24a" strokeWidth="4" />
          </g>
        ))}
        <path d="M0 760 H1600 V1000 H0 Z" fill="#120b07" />
        {[260, 640, 960, 1340].map((x) => <rect key={x} x={x - 120} y="760" width="240" height="40" fill="#3a2414" />)}
      </svg>
      <FloatingCandles count={40} maxY={55} seed={17} />
      <Particles kind="gold" density={0.8} />
      <Vignette strength={0.7} />
    </div>
  );
}

export function Scene({ name }: { name: string }) {
  switch (name) {
    case 'corridor':
      return <Corridor />;
    case 'entrance':
      return <Entrance />;
    case 'potions':
      return <Potions />;
    case 'chess':
      return <Chess />;
    case 'library':
      return <Library />;
    case 'stairs':
      return <Stairs />;
    case 'chamber':
      return <Chamber />;
    default:
      return <GreatHall />;
  }
}
