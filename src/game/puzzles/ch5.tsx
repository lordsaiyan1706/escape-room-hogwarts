import { motion } from 'framer-motion';
import { useState } from 'react';
import { audio } from '../../audio/engine';
import { MagicButton } from '../../ui/kit';
import { ChessPiece, CipherGlyph, Rune } from '../../ui/Glyphs';
import { Bottle } from './ch2';
import { Card, HoldTogether, partnerName, type PuzzleProps } from './widgets';

const INGREDIENT_LOOK: Record<string, any> = {
  moonstone: { shape: 'round', contents: 'powder', color: '#c9d3e0' },
  unicorn: { shape: 'slender', contents: 'strand', color: '#f4f1ea' },
  asphodel: { shape: 'square', contents: 'powder', color: '#c6a7d8' },
  wolfsbane: { shape: 'wide', contents: 'leaves', color: '#4b2e6b' },
  phoenix: { shape: 'teardrop', contents: 'liquid', color: '#fff3c4', glow: '#ffcf5a' },
  dragon: { shape: 'tall', contents: 'liquid', color: '#8e1020' },
};

function Stair({ dir, ghost, size = 110 }: { dir: number; ghost?: number; size?: number }) {
  return (
    <div className="relative" style={{ width: size, height: size }}>
      {ghost !== undefined && (
        <div className="absolute inset-0" style={{ transform: `rotate(${ghost * 90}deg)` }}>
          <svg viewBox="0 0 100 100" className="h-full w-full">
            <path d="M38 92 V30 H26 L50 4 L74 30 H62 V92 Z" fill="none" stroke="#f2d78d" strokeWidth="2" strokeDasharray="4 3" opacity="0.7" />
          </svg>
        </div>
      )}
      <motion.div className="absolute inset-0" animate={{ rotate: dir * 90 }} transition={{ type: 'spring', stiffness: 80, damping: 14 }}>
        <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-[0_6px_10px_rgba(0,0,0,0.7)]">
          <path d="M38 92 V30 H26 L50 4 L74 30 H62 V92 Z" fill="#6b5a46" stroke="#2a1f14" strokeWidth="2" />
          {[40, 50, 60, 70, 80].map((y) => <path key={y} d={`M38 ${y} H62`} stroke="#3a2c1e" strokeWidth="2" />)}
          <path d="M34 92 V30 M66 92 V30" stroke="#c9a24a" strokeWidth="2" />
        </svg>
      </motion.div>
      <div className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#2a1f14] bg-[#8a7860]" />
    </div>
  );
}

export function C5Stairs({ data, act, view }: PuzzleProps) {
  const [pulled, setPulled] = useState<number | null>(null);
  if (data.role === 'map')
    return (
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_320px]">
        <div className="parchment relative mx-auto w-full max-w-2xl rounded-md p-6">
          <p className="text-center font-heading text-sm uppercase tracking-[0.25em] text-wine">The Gallery of Shifting Stairs</p>
          <div className="mt-4 flex flex-col items-center gap-2 md:flex-row md:justify-around">
            {data.dirs.map((d: number, i: number) => {
              const ok = d === data.target[i];
              const need = (data.target[i] - d + 4) % 4;
              return (
                <div key={i} className="flex flex-col items-center">
                  <p className="font-heading text-xs uppercase tracking-[0.2em] text-ink/70">Staircase {['I', 'II', 'III'][i]}</p>
                  <div className={`rounded-full p-2 ${ok ? 'bg-emerald-600/20' : ''}`}>
                    <Stair dir={d} ghost={data.target[i]} />
                  </div>
                  <p className="text-sm text-ink">points <b>{data.dirNames[d]}</b></p>
                  <p className="text-sm italic text-ink/60">must point {data.dirNames[data.target[i]]} {ok ? '✓' : `(${need} quarter-turn${need > 1 ? 's' : ''} clockwise)`}</p>
                </div>
              );
            })}
          </div>
          <p className="mt-4 text-center text-sm italic text-ink/60">Dotted outlines show where each staircase must point to make one path to the hidden door.</p>
        </div>
        <Card className="h-fit">
          <p className="font-heading text-xs uppercase tracking-[0.25em] text-gold/80">You see the stairs</p>
          <p className="mt-1 text-parchment/85">{partnerName(view)} stands by the levers in the dark. Tell them what each staircase needs; they know which lever turns which stair.</p>
          <p className="mt-3 text-sm italic text-parchment/60">Lever pulls so far: {data.pulls}</p>
        </Card>
      </div>
    );
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1fr_320px]">
      <div className="grid gap-4 sm:grid-cols-3">
        {data.levers.map((l: any, i: number) => (
          <Card key={l.name} className="flex flex-col items-center gap-3 text-center">
            <p className="font-heading text-sm text-gold-light">{l.name}</p>
            <button
              aria-label={`Pull ${l.name}`}
              onClick={() => {
                setPulled(i);
                audio.sfx('stairs');
                act({ type: 'lever', n: i });
                setTimeout(() => setPulled(null), 700);
              }}
              className="relative h-36 w-16"
            >
              <div className="absolute bottom-0 left-1/2 h-8 w-14 -translate-x-1/2 rounded-t-lg bg-gradient-to-b from-[#5a4a3a] to-[#2a1f14]" />
              <motion.div className="absolute bottom-6 left-1/2 h-28 w-3 origin-bottom -translate-x-1/2 rounded bg-gradient-to-r from-[#8a7860] to-[#4a3a2a]" animate={{ rotate: pulled === i ? 38 : -20 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }}>
                <div className="absolute -left-2.5 -top-3 h-8 w-8 rounded-full bg-gradient-to-br from-[#f2d78d] to-[#8a6a2a] shadow-[0_0_14px_rgba(242,215,141,0.6)]" />
              </motion.div>
            </button>
            <p className="text-sm italic text-parchment/75">{l.text}</p>
          </Card>
        ))}
      </div>
      <Card className="h-fit">
        <p className="font-heading text-xs uppercase tracking-[0.25em] text-gold/80">You hold the levers</p>
        <p className="mt-1 text-parchment/85">Somewhere above, stone grinds against stone with every pull. Only {partnerName(view)} can see where the stairs now point.</p>
        <p className="mt-3 text-sm italic text-parchment/60">Lever pulls so far: {data.pulls}</p>
      </Card>
    </div>
  );
}

function SealFace({ kind, id, label }: { kind: string; id: string; label: string }) {
  if (kind === 'glyph') return <CipherGlyph glyph={id} size={54} className="text-gold-light" />;
  if (kind === 'rune') return <Rune id={id} size={56} className="text-sky-200" glow />;
  if (kind === 'piece') return <ChessPiece type={id} color="white" size={56} />;
  return (
    <div className="flex flex-col items-center">
      <Bottle {...INGREDIENT_LOOK[id]} size={26} />
      <span className="-mt-1 text-[11px] leading-tight text-gold-light">{label}</span>
    </div>
  );
}

export function C5Seals({ data, act, view }: PuzzleProps) {
  return (
    <div className="space-y-5">
      <div className="relative mx-auto grid max-w-4xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {data.seals.map((s: any, i: number) => {
          const opt = s.options[s.current];
          return (
            <Card key={s.name} className="flex flex-col items-center gap-3 text-center">
              <p className="font-heading text-xs uppercase tracking-[0.2em] text-gold/80">{['I', 'II', 'III', 'IV'][i]} · {s.name}</p>
              <div className="relative grid h-32 w-32 place-items-center rounded-full" style={{ background: 'radial-gradient(circle, #1c2a5c, #070b1a)', boxShadow: data.lastLit === 4 ? '0 0 40px #f2d78d' : 'inset 0 0 20px rgba(0,0,0,0.9), 0 0 0 3px #8a6a2a, 0 0 0 6px #2a1f14' }}>
                <svg viewBox="0 0 100 100" className="anim-spin-slow absolute inset-0 h-full w-full opacity-60" aria-hidden>
                  <circle cx="50" cy="50" r="44" fill="none" stroke="#c9a24a" strokeWidth="0.8" strokeDasharray="3 4" />
                </svg>
                <motion.div key={opt.id} initial={{ rotate: -90, opacity: 0, scale: 0.6 }} animate={{ rotate: 0, opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 14 }}>
                  <SealFace kind={s.kind} id={opt.id} label={opt.label} />
                </motion.div>
              </div>
              {s.mine ? (
                <div className="flex gap-2">
                  <MagicButton size="sm" variant="ghost" onClick={() => act({ type: 'turn', seal: i, dir: -1 })} aria-label="Turn left">◀</MagicButton>
                  <MagicButton size="sm" variant="ghost" onClick={() => act({ type: 'turn', seal: i, dir: 1 })} aria-label="Turn right">▶</MagicButton>
                </div>
              ) : (
                <p className="text-[11px] uppercase tracking-[0.2em] text-parchment/50">turned by {partnerName(view)}</p>
              )}
              {s.riddle ? (
                <p className="font-hand text-base leading-snug text-parchment">“{s.riddle}”</p>
              ) : (
                <p className="text-sm italic text-parchment/55">The riddle for this seal is carved on {partnerName(view)}&rsquo;s side of the door.</p>
              )}
            </Card>
          );
        })}
      </div>
      <div className="flex flex-col items-center gap-2">
        <MagicButton size="lg" variant="ruby" onClick={() => act({ type: 'press' })}>Press the four seals</MagicButton>
        {data.lastLit !== null && data.lastLit < 4 && <p className="italic text-parchment/70">Last time, {data.lastLit} of the four seals blazed.</p>}
      </div>
    </div>
  );
}

export function C5Hands({ data, act, view }: PuzzleProps) {
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative">
        <svg viewBox="0 0 300 200" className="w-[min(90vw,520px)]" aria-hidden>
          <defs>
            <radialGradient id="handGlow">
              <stop offset="0" stopColor="rgba(242,215,141,0.7)" />
              <stop offset="1" stopColor="rgba(242,215,141,0)" />
            </radialGradient>
          </defs>
          {[90, 210].map((x, i) => {
            const on = i === 0 ? data.holdingA : data.holdingB;
            return (
              <g key={x}>
                {on && <circle cx={x} cy="100" r="70" fill="url(#handGlow)" />}
                <path
                  transform={`translate(${x - 40} 40) ${i === 0 ? '' : 'scale(-1 1) translate(-80 0)'}`}
                  d="M30 120 C14 110 8 90 12 76 L18 52 C19 46 27 46 27 52 L28 66 L30 20 C30 13 40 13 40 20 L41 60 L44 12 C44 5 54 5 54 12 L54 60 L58 18 C58 11 68 11 68 18 L66 64 L72 40 C73 33 82 35 81 42 L74 92 C70 112 56 124 30 120 Z"
                  fill={on ? 'rgba(242,215,141,0.55)' : 'rgba(242,215,141,0.12)'}
                  stroke="#f2d78d"
                  strokeWidth="2"
                />
              </g>
            );
          })}
        </svg>
      </div>
      <HoldTogether data={data} act={act} you={view.you} partnerName={partnerName(view)} label="Place your hand" />
    </div>
  );
}
