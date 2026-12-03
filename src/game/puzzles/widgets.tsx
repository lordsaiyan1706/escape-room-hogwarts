import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import type { ClientView } from '../../../shared/protocol';
import { audio } from '../../audio/engine';
import { MagicButton, inputClass } from '../../ui/kit';

export interface PuzzleProps {
  view: ClientView;
  data: any;
  act: (action: unknown) => void;
  activeItem: string | null;
  clearItem: () => void;
}

export function journalData<T = any>(view: ClientView, id: string): T | undefined {
  return view.journal.find((j) => j.id === id)?.data as T | undefined;
}

export function AnswerBox({ onSubmit, placeholder, label = 'Speak the words', attempts, maxLength = 40 }: { onSubmit: (text: string) => void; placeholder?: string; label?: string; attempts?: number; maxLength?: number }) {
  const [text, setText] = useState('');
  const [shake, setShake] = useState(0);
  const prevAttempts = useRef(attempts);
  useEffect(() => {
    if (attempts !== undefined && prevAttempts.current !== undefined && attempts > prevAttempts.current) setShake((s) => s + 1);
    prevAttempts.current = attempts;
  }, [attempts]);
  return (
    <motion.form
      key={shake}
      animate={shake ? { x: [0, -12, 10, -6, 4, 0] } : undefined}
      transition={{ duration: 0.45 }}
      className="flex w-full flex-col gap-2 sm:flex-row"
      onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim()) return;
        audio.sfx('cast');
        onSubmit(text);
      }}
    >
      <input aria-label={label} value={text} maxLength={maxLength} onChange={(e) => setText(e.target.value)} placeholder={placeholder} className={`${inputClass} flex-1 text-center font-heading tracking-[0.2em] uppercase`} autoComplete="off" autoCapitalize="characters" spellCheck={false} />
      <MagicButton type="submit">{label}</MagicButton>
    </motion.form>
  );
}

/** Press and hold together. Shows both players' hands. */
export function HoldTogether({ data, act, you, partnerName, label = 'Alohomora', disabled }: { data: { holdingA: boolean; holdingB: boolean; holdMs: number }; act: (a: unknown) => void; you: 'A' | 'B'; partnerName: string; label?: string; disabled?: boolean }) {
  const [down, setDown] = useState(false);
  const mine = you === 'A' ? data.holdingA : data.holdingB;
  const theirs = you === 'A' ? data.holdingB : data.holdingA;
  const both = mine && theirs;
  const set = (v: boolean) => {
    if (disabled) return;
    if (v === down) return;
    setDown(v);
    act({ type: 'hold', down: v });
  };
  useEffect(() => {
    const up = () => set(false);
    addEventListener('pointerup', up);
    addEventListener('blur', up);
    return () => {
      removeEventListener('pointerup', up);
      removeEventListener('blur', up);
    };
  });
  useEffect(() => {
    if (both) audio.sfx('charge');
  }, [both]);
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        <svg viewBox="0 0 120 120" className="absolute -inset-4 h-[calc(100%+2rem)] w-[calc(100%+2rem)] -rotate-90" aria-hidden>
          <circle cx="60" cy="60" r="55" fill="none" stroke="rgba(242,215,141,0.15)" strokeWidth="4" />
          <motion.circle cx="60" cy="60" r="55" fill="none" stroke="#f2d78d" strokeWidth="4" strokeLinecap="round" strokeDasharray="346" initial={false} animate={{ strokeDashoffset: both ? 0 : 346 }} transition={{ duration: both ? data.holdMs / 1000 : 0.3, ease: 'linear' }} />
        </svg>
        <button
          disabled={disabled}
          onPointerDown={(e) => {
            e.preventDefault();
            audio.unlock();
            set(true);
          }}
          onPointerUp={() => set(false)}
          onPointerLeave={() => set(false)}
          onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && set(true)}
          onKeyUp={() => set(false)}
          onContextMenu={(e) => e.preventDefault()}
          className={`relative grid h-36 w-36 touch-none select-none place-items-center rounded-full border-2 font-heading text-sm uppercase tracking-[0.2em] transition md:h-44 md:w-44 ${mine ? 'scale-95 border-gold-light bg-gold/30 text-ink shadow-[0_0_50px_rgba(242,215,141,0.8)]' : 'border-gold/60 bg-night/70 text-gold-light shadow-[0_0_20px_rgba(242,215,141,0.25)] hover:bg-gold/10'} disabled:opacity-40`}
        >
          <span className="pointer-events-none">
            {mine ? 'Holding…' : label}
            <span className="mt-1 block text-[10px] normal-case tracking-normal opacity-70">{mine ? 'don’t let go' : 'press & hold'}</span>
          </span>
        </button>
      </div>
      <div className="flex gap-6 text-sm">
        <span className={mine ? 'text-gold-light' : 'text-parchment/50'}>✋ You {mine ? '— holding' : ''}</span>
        <span className={theirs ? 'text-gold-light' : 'text-parchment/50'}>✋ {partnerName} {theirs ? '— holding' : ''}</span>
      </div>
      <p className="max-w-sm text-center italic text-parchment/70">{both ? 'Hold… hold…' : theirs ? `${partnerName} is holding — join them now!` : 'Count down together, then press and hold at the same moment.'}</p>
    </div>
  );
}

/** Trace a rune by sweeping through its points in order (mouse or finger). */
export function RuneTracer({ points, done, onDone, color = '#f2d78d' }: { points: number[][]; done: boolean; onDone: () => void; color?: string }) {
  const [reached, setReached] = useState(done ? points.length : 0);
  const [drawing, setDrawing] = useState(false);
  const [trail, setTrail] = useState<number[][]>([]);
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (done) setReached(points.length);
  }, [done, points.length]);

  const toLocal = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100];
  };
  const move = (e: React.PointerEvent) => {
    if (!drawing || reached >= points.length) return;
    const [x, y] = toLocal(e);
    setTrail((t) => [...t.slice(-60), [x, y]]);
    const target = points[reached];
    if (Math.hypot(target[0] - x, target[1] - y) < 9) {
      const n = reached + 1;
      setReached(n);
      audio.sfx('sparkle');
      if (n >= points.length) {
        setDrawing(false);
        onDone();
      }
    }
  };
  const start = (e: React.PointerEvent) => {
    if (reached >= points.length) return;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    const [x, y] = toLocal(e);
    // must start at the first point (or continue from the last reached)
    const from = points[Math.max(0, reached - 1)];
    if (reached === 0 ? Math.hypot(points[0][0] - x, points[0][1] - y) < 12 : Math.hypot(from[0] - x, from[1] - y) < 14) {
      setDrawing(true);
      if (reached === 0) {
        setReached(1);
        audio.sfx('sparkle');
      }
    }
  };
  const complete = reached >= points.length;
  return (
    <svg
      ref={ref}
      viewBox="0 0 100 100"
      className="aspect-square w-full max-w-[280px] touch-none select-none rounded-full"
      style={{ background: 'radial-gradient(circle, rgba(20,30,70,0.85), rgba(5,8,26,0.95))', boxShadow: complete ? `0 0 40px ${color}` : '0 0 0 1px rgba(201,162,74,0.4)' }}
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={() => {
        setDrawing(false);
        setTrail([]);
        if (!complete) setReached(0);
      }}
      role="img"
      aria-label="Rune tracing pad"
    >
      <polyline points={points.map((p) => p.join(',')).join(' ')} fill="none" stroke="rgba(242,215,141,0.18)" strokeWidth="3" strokeLinejoin="round" strokeDasharray="2 3" />
      <polyline points={points.slice(0, reached).map((p) => p.join(',')).join(' ')} fill="none" stroke={color} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 3px ${color})` }} />
      {drawing && trail.length > 1 && <polyline points={trail.map((p) => p.join(',')).join(' ')} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.2" />}
      {points.map((p, i) => {
        const isNext = i === reached;
        if (i > 0 && i === points.length - 1 && p[0] === points[0][0] && p[1] === points[0][1] && reached < points.length - 1) return null;
        return (
          <g key={i}>
            <circle cx={p[0]} cy={p[1]} r={isNext ? 4.5 : 3} fill={i < reached ? color : isNext ? '#fff7d6' : 'rgba(242,215,141,0.35)'} className={isNext ? 'anim-pulse' : ''} />
            {i === 0 && reached === 0 && <text x={p[0]} y={p[1] - 7} fontSize="5" textAnchor="middle" fill="#f2d78d">start</text>}
          </g>
        );
      })}
    </svg>
  );
}

export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`glass gold-frame rounded-xl p-4 md:p-6 ${className}`}>{children}</div>;
}

export function Parchment({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`parchment rounded-md p-4 md:p-6 ${className}`}>{children}</div>;
}

export function partnerName(view: ClientView) {
  return view.players[view.you === 'A' ? 'B' : 'A']?.name ?? 'your partner';
}
