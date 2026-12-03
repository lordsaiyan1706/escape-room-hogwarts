// Shared scenery pieces: night sky, castle silhouette, torches, floating candles.
import { useMemo } from 'react';

export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function NightSky({ moon = true, className = '' }: { moon?: boolean; className?: string }) {
  const stars = useMemo(() => {
    const r = seeded(7);
    return Array.from({ length: 140 }, () => ({ x: r() * 100, y: r() * 70, s: r() * 1.4 + 0.3, d: r() * 4 }));
  }, []);
  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 70% 10%, #1d2b63 0%, #0b1330 45%, #04060f 100%)' }} />
      <div className="absolute inset-0 opacity-40" style={{ background: 'radial-gradient(ellipse at 20% 70%, rgba(90,40,120,0.5), transparent 55%)' }} />
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100">
        {stars.map((st, i) => (
          <circle key={i} cx={st.x} cy={st.y} r={st.s * 0.12} fill="#fff8e6" className="anim-twinkle" style={{ animationDelay: `${st.d}s` }} />
        ))}
      </svg>
      {moon && (
        <div className="absolute right-[12%] top-[9%] h-24 w-24 rounded-full md:h-32 md:w-32" style={{ background: 'radial-gradient(circle at 40% 40%, #fffdf2, #f3e7c4 55%, #cdbb8e)', boxShadow: '0 0 60px 20px rgba(255,245,210,0.25), 0 0 160px 60px rgba(255,245,210,0.12)' }} />
      )}
    </div>
  );
}

/** Original silhouette of a sprawling castle on a crag. */
export function Castle({ className = '', lit = true }: { className?: string; lit?: boolean }) {
  const windows = useMemo(() => {
    const r = seeded(11);
    return Array.from({ length: 46 }, () => ({ x: 120 + r() * 760, y: 230 + r() * 150, on: r() > 0.35 }));
  }, []);
  return (
    <svg viewBox="0 0 1000 420" preserveAspectRatio="xMidYMax slice" className={`absolute inset-x-0 bottom-0 h-[55%] w-full ${className}`} aria-hidden>
      <defs>
        <linearGradient id="castleG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#141a38" />
          <stop offset="1" stopColor="#05070f" />
        </linearGradient>
        <linearGradient id="lakeG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d1533" />
          <stop offset="1" stopColor="#03050c" />
        </linearGradient>
      </defs>
      <path d="M0 360 Q200 330 420 350 Q700 320 1000 350 V420 H0 Z" fill="url(#lakeG)" />
      <path
        fill="url(#castleG)"
        d="M60 380 L110 330 L150 340 L190 300 L230 310 L250 260 L262 260 L262 200 L256 200 L268 150 L280 200 L274 200 L274 262 L300 262 L300 230 L318 230 L318 180 L312 180 L326 120 L340 180 L334 180 L334 250 L370 250 L370 210 L392 210 L392 160 L386 160 L401 96 L416 160 L410 160 L410 240 L440 240 L440 190 L470 190 L470 140 L464 140 L482 60 L500 140 L494 140 L494 200 L530 200 L530 150 L552 150 L552 110 L546 110 L561 50 L576 110 L570 110 L570 190 L606 190 L606 230 L640 230 L640 170 L634 170 L650 118 L666 170 L660 170 L660 250 L700 250 L700 210 L722 210 L722 160 L716 160 L730 112 L744 160 L738 160 L738 260 L780 260 L780 230 L800 230 L800 190 L795 190 L808 150 L821 190 L816 190 L816 280 L860 300 L900 310 L940 350 L1000 370 L1000 420 L0 420 Z"
      />
      {lit &&
        windows.map((w, i) =>
          w.on ? <rect key={i} x={w.x} y={w.y} width="3.4" height="5.5" rx="1.5" fill="#ffd58a" opacity={0.75} className="anim-twinkle" style={{ animationDelay: `${(i % 9) * 0.7}s`, animationDuration: '6s' }} /> : null,
        )}
      {lit && <path d="M0 382 Q500 372 1000 384" stroke="#ffd58a" strokeOpacity="0.08" strokeWidth="18" />}
    </svg>
  );
}

export function Torch({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <circle cx="0" cy="-30" r="70" fill="url(#torchGlow)" />
      <path d="M-6 0 L6 0 L4 30 L-4 30 Z" fill="#2a1d12" stroke="#5a4326" strokeWidth="1" />
      <path d="M-10 -2 h20 v5 h-20 z" fill="#4a3520" />
      <g className="anim-flicker">
        <path d="M0 -40 C10 -26 12 -14 8 -6 C5 0 -5 0 -8 -6 C-12 -14 -8 -24 0 -40 Z" fill="#ff9a2e" />
        <path d="M0 -28 C5 -20 6 -12 4 -7 C2 -3 -2 -3 -4 -7 C-6 -12 -4 -18 0 -28 Z" fill="#ffe29a" />
      </g>
    </g>
  );
}

export function TorchDefs() {
  return (
    <defs>
      <radialGradient id="torchGlow">
        <stop offset="0" stopColor="rgba(255,180,80,0.45)" />
        <stop offset="1" stopColor="rgba(255,150,60,0)" />
      </radialGradient>
      <radialGradient id="candleGlow">
        <stop offset="0" stopColor="rgba(255,214,140,0.55)" />
        <stop offset="1" stopColor="rgba(255,200,120,0)" />
      </radialGradient>
    </defs>
  );
}

/** Floating candles, positioned in % of their container. */
export function FloatingCandles({ count = 24, seed = 3, className = '', maxY = 45 }: { count?: number; seed?: number; className?: string; maxY?: number }) {
  const candles = useMemo(() => {
    const r = seeded(seed);
    return Array.from({ length: count }, () => ({ x: r() * 96 + 2, y: r() * maxY + 2, s: 0.55 + r() * 0.7, d: r() * 6 }));
  }, [count, seed, maxY]);
  return (
    <div className={`pointer-events-none absolute inset-0 isolate ${className}`} aria-hidden>
      {candles.map((c, i) => (
        <div key={i} className="anim-float absolute" style={{ left: `${c.x}%`, top: `${c.y}%`, animationDelay: `${c.d}s`, animationDuration: `${5 + c.d}s`, zIndex: Math.round(c.s * 10) }}>
          <svg width="26" height="70" viewBox="0 0 26 70" style={{ transform: `scale(${c.s})`, overflow: 'visible' }}>
            <circle cx="13" cy="12" r="26" fill="rgba(255,205,120,0.13)" />
            <g className="anim-flicker">
              <path d="M13 0 C17 7 18 12 15 16 C14 18 12 18 11 16 C8 12 9 7 13 0 Z" fill="#ffcf6a" />
              <path d="M13 6 C15 10 15 13 14 15 C13 16 12 16 12 15 C11 13 11 10 13 6 Z" fill="#fff6d6" />
            </g>
            <rect x="8" y="17" width="10" height="44" rx="2" fill="#f4ecd8" />
            <path d="M8 22 q3 4 0 10" stroke="#e4d7b8" strokeWidth="2" fill="none" />
          </svg>
        </div>
      ))}
    </div>
  );
}

export function Vignette({ strength = 0.85 }: { strength?: number }) {
  return <div className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,${strength}) 100%)` }} aria-hidden />;
}
