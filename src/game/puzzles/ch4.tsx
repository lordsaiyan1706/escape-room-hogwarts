import { AnimatePresence, motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { audio } from '../../audio/engine';
import { seeded } from '../../scenes/common';
import { Icon } from '../../ui/kit';
import { Rune } from '../../ui/Glyphs';
import { AnswerBox, Card, partnerName, type PuzzleProps } from './widgets';

/** A tall bookcase illustration used as the backdrop for searching. */
function BookcaseArt({ side }: { side: string }) {
  const books = useMemo(() => {
    const r = seeded(side === 'east' ? 21 : 44);
    const colors = ['#5a1a1a', '#1f3a5a', '#2a4a2a', '#6b4423', '#3a2a4a', '#7a5a2a', '#1a1a2a', '#6a2a3a'];
    const rows: { x: number; w: number; h: number; c: string; tilt: number }[][] = [];
    for (let row = 0; row < 4; row++) {
      const list = [];
      let x = 4;
      while (x < 96) {
        const w = 1.6 + r() * 2.4;
        if (r() < 0.08) {
          x += 4;
          continue;
        }
        list.push({ x, w, h: 13 + r() * 6, c: colors[Math.floor(r() * colors.length)], tilt: r() < 0.06 ? -12 : 0 });
        x += w + 0.25;
      }
      rows.push(list);
    }
    return rows;
  }, [side]);
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
      <rect width="100" height="100" fill="#1e120a" />
      {books.map((row, ri) => {
        const base = 22 + ri * 23;
        return (
          <g key={ri}>
            {row.map((b, i) => (
              <g key={i} transform={b.tilt ? `rotate(${b.tilt} ${b.x} ${base})` : undefined}>
                <rect x={b.x} y={base - b.h} width={b.w} height={b.h} fill={b.c} />
                <rect x={b.x} y={base - b.h + 2} width={b.w} height="0.6" fill="#c9a24a" opacity="0.5" />
                <rect x={b.x} y={base - 3} width={b.w} height="0.6" fill="#c9a24a" opacity="0.4" />
              </g>
            ))}
            <rect x="0" y={base} width="100" height="2.6" fill="#4a2e18" />
          </g>
        );
      })}
      <rect x="0" y="0" width="3" height="100" fill="#3a2414" />
      <rect x="97" y="0" width="3" height="100" fill="#3a2414" />
    </svg>
  );
}

export function C4Search({ data, act, view, activeItem, clearItem }: PuzzleProps) {
  const [open, setOpen] = useState<string | null>(null);
  const spot = data.spots.find((s: any) => s.id === open);
  return (
    <div className="space-y-4">
      <div className="relative mx-auto aspect-[4/3] w-full max-w-4xl overflow-hidden rounded-lg border-4 border-[#3a2414] shadow-2xl md:aspect-[16/9]">
        <BookcaseArt side={data.side} />
        <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 40%, transparent 30%, rgba(0,0,0,0.65))' }} />
        {data.spots.map((s: any) => (
          <motion.button
            key={s.id}
            onClick={() => {
              setOpen(s.id);
              if (activeItem && s.needs) {
                act({ type: 'use', item: activeItem, target: s.id });
                clearItem();
              } else if (activeItem) {
                audio.sfx('fail');
                clearItem();
              } else if (!s.text) act({ type: 'search', id: s.id });
              audio.sfx('tap');
            }}
            className="group absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${s.x}%`, top: `${s.y}%` }}
            whileHover={{ scale: 1.12 }}
            aria-label={s.label}
          >
            <span className={`grid h-12 w-12 place-items-center rounded-full border-2 md:h-16 md:w-16 ${s.solved ? 'border-emerald-300/70 bg-emerald-300/10' : activeItem && s.needs ? 'anim-pulse border-sky-200 bg-sky-300/25' : s.text ? 'border-gold/40 bg-gold/10' : 'anim-pulse border-gold-light/80 bg-gold/20'}`} style={{ boxShadow: '0 0 22px rgba(242,215,141,0.35)' }}>
              {s.solved && <Icon name="check" className="text-emerald-200" />}
            </span>
            <span className="pointer-events-none absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap rounded bg-black/80 px-2 py-0.5 font-heading text-[10px] uppercase tracking-wider text-gold-light md:text-xs">{s.label}</span>
          </motion.button>
        ))}
        <div className="pointer-events-none absolute left-3 top-3 rounded bg-black/70 px-3 py-1 font-heading text-[10px] uppercase tracking-[0.25em] text-gold/80">The {data.side} shelves</div>
      </div>
      <AnimatePresence mode="wait">
        {spot?.text && (
          <motion.div key={spot.id + spot.text} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="parchment mx-auto max-w-2xl rounded-md p-4">
            <p className="font-heading text-sm text-wine">{spot.label}</p>
            <p className="font-hand text-lg text-ink">{spot.text}</p>
            {spot.needs && !spot.solved && <p className="mt-1 text-sm italic text-ink/60">Something from the satchel might help here. Open the satchel, choose “Use”, then tap this.</p>}
          </motion.div>
        )}
      </AnimatePresence>
      <p className="text-center text-sm italic text-parchment/60">{partnerName(view)} is searching the other side of the library. Tell each other what you find.</p>
    </div>
  );
}

export function C4Runes({ data, act }: PuzzleProps) {
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
      {data.role === 'page' ? (
        <div className="relative mx-auto w-full max-w-3xl">
          <div className="parchment grid gap-6 rounded-md p-6 md:grid-cols-2 md:p-10">
          <div className="pointer-events-none absolute inset-y-4 left-1/2 hidden w-px bg-[rgba(80,50,20,0.25)] md:block" aria-hidden />
            <div className="hidden md:block">
              <p className="text-center font-heading text-sm uppercase tracking-[0.25em] text-wine">The Book of the Chamber</p>
              <svg viewBox="0 0 100 100" className="mx-auto mt-4 h-40 w-40 text-wine/70">
                <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeWidth="1" />
                <circle cx="50" cy="50" r="36" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 2" />
                <path d="M42 26 L52 50 L42 74 L32 50 Z M58 26 L68 50 L58 74 L48 50 Z" fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
              <p className="mt-4 text-center font-hand italic text-ink/60">“Only for those who read it together.”</p>
            </div>
            <div className="flex flex-col justify-center gap-6">
              {data.words.map((w: string[], i: number) => (
                <motion.div key={i} className="flex flex-wrap justify-center gap-1.5 border-b border-ink/25 pb-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 + i * 0.5 }}>
                  {w.map((id, j) => (
                    <div key={j} className="flex flex-col items-center">
                      <Rune id={id} size={44} className="text-ink" />
                      <span className="text-[10px] text-ink/40">{j + 1}</span>
                    </div>
                  ))}
                </motion.div>
              ))}
              <p className="text-center text-sm italic text-ink/60">Three words. Describe each rune to your partner.</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="parchment rounded-md p-5 md:p-7">
          <p className="mb-3 text-center font-heading text-sm uppercase tracking-[0.25em] text-wine">A Primer of Ancient Runes</p>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
            {data.primer.runes.map((r: any) => (
              <div key={r.id} className="flex items-center justify-center gap-2 rounded border border-ink/20 bg-white/30 py-1.5">
                <Rune id={r.id} size={34} className="text-ink" />
                <span className="font-heading text-xl text-wine">{r.letter}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-3 rounded border border-wine/30 bg-wine/10 p-3">
            <Rune id="bond" size={44} className="text-wine" glow />
            <p className="italic text-ink/80">{data.primer.special.meaning}</p>
          </div>
        </div>
      )}
      <Card className="h-fit space-y-3">
        <p className="font-heading text-xs uppercase tracking-[0.25em] text-gold/80">Write the message</p>
        <p className="italic text-parchment/70">When you have decoded all three words, either of you may speak them to the book.</p>
        <AnswerBox onSubmit={(text) => act({ type: 'answer', text })} label="Read aloud" placeholder="Three words" attempts={data.attempts} maxLength={60} />
      </Card>
    </div>
  );
}

function Book({ color, title, selected, glow, onClick, idx }: { color: string; title?: string; selected?: boolean; glow?: boolean; onClick?: () => void; idx: number }) {
  const light = color === '#d9d4c7';
  return (
    <motion.button
      layout
      onClick={onClick}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      whileHover={onClick ? { y: -10 } : undefined}
      animate={{ y: selected ? -22 : 0 }}
      className={`relative flex h-56 w-[13%] min-w-[44px] max-w-20 flex-col items-center justify-between rounded-t-sm py-3 md:h-72 ${selected ? 'ring-2 ring-gold-light' : ''}`}
      style={{ background: `linear-gradient(90deg, rgba(0,0,0,0.35), transparent 20%, rgba(255,255,255,0.12) 45%, transparent 60%, rgba(0,0,0,0.4)), ${color}`, boxShadow: glow ? '0 0 26px rgba(242,215,141,0.75)' : '0 6px 12px rgba(0,0,0,0.6)' }}
      aria-label={title ?? `${['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth'][idx]} book`}
    >
      <span className="h-1 w-full" style={{ background: '#c9a24a' }} />
      {title ? (
        <span className={`font-heading text-[10px] leading-tight md:text-xs ${light ? 'text-ink' : 'text-gold-light'}`} style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>
          <span className="text-base text-[#f8e7a8] [text-shadow:0_0_8px_#f2d78d] md:text-lg" style={{ color: light ? '#7a1830' : undefined }}>{title[0]}</span>
          {title.slice(1)}
        </span>
      ) : (
        <span className="h-10 w-3/5 rounded-sm border border-[#c9a24a]/60" />
      )}
      <span className="h-1 w-full" style={{ background: '#c9a24a' }} />
    </motion.button>
  );
}

export function C4Shelf({ data, act, view }: PuzzleProps) {
  const [sel, setSel] = useState<number | null>(null);
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <div>
        <div className="relative mx-auto max-w-3xl rounded-md px-3 pt-8 md:px-8" style={{ background: 'linear-gradient(#2a1a10,#160d06)', boxShadow: 'inset 0 0 40px rgba(0,0,0,0.9)' }}>
          <div className="flex items-end justify-center gap-1.5 md:gap-3">
            {data.books.map((b: any, i: number) => (
              <Book
                key={b.id}
                idx={i}
                color={b.color}
                selected={sel === i}
                onClick={() => {
                  audio.sfx('book');
                  if (sel === null) setSel(i);
                  else {
                    if (sel !== i) act({ type: 'swap', i: sel, j: i });
                    setSel(null);
                  }
                }}
              />
            ))}
          </div>
          <div className="h-5 rounded-b" style={{ background: 'linear-gradient(#6b4423,#3a2414)' }} />
        </div>
        <p className="mt-3 text-center italic text-parchment/70">Tap one book, then another, to swap them. Positions count from the left (1) to the right (6).</p>
      </div>
      <Card className="h-fit">
        <p className="font-heading text-xs uppercase tracking-[0.25em] text-gold/80">Madam Pennyworth&rsquo;s notes (your half)</p>
        <ul className="mt-2 space-y-2 font-hand text-lg leading-snug text-parchment">
          {data.clues.map((c: string) => (
            <li key={c} className="border-l-2 border-gold/40 pl-3">{c}</li>
          ))}
        </ul>
        <p className="mt-3 text-sm italic text-parchment/60">{partnerName(view)} holds three more notes. Read yours aloud!</p>
        <p className="mt-1 text-sm text-parchment/50">Swaps so far: {data.swaps}</p>
      </Card>
    </div>
  );
}

export function C4Word({ data, act }: PuzzleProps) {
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      <div className="relative mx-auto w-full max-w-3xl rounded-md px-3 pt-8 md:px-8" style={{ background: 'linear-gradient(#2a1a10,#160d06)', boxShadow: 'inset 0 0 40px rgba(0,0,0,0.9)' }}>
        <div className="flex items-end justify-center gap-1.5 md:gap-3">
          {data.books.map((b: any, i: number) => (
            <Book key={b.id} idx={i} color={b.color} title={b.title} glow />
          ))}
        </div>
        <div className="h-5 rounded-b" style={{ background: 'linear-gradient(#6b4423,#3a2414)' }} />
      </div>
      <Card className="h-fit space-y-3">
        <p className="font-heading text-xs uppercase tracking-[0.25em] text-gold/80">“First letters speak.”</p>
        <p className="italic text-parchment/70">The Book of the Chamber waits, its last page blank. Speak the word.</p>
        <AnswerBox onSubmit={(text) => act({ type: 'answer', text })} label="Speak" placeholder="The word" attempts={data.attempts} />
      </Card>
    </div>
  );
}
