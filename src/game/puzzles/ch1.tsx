import { AnimatePresence, motion } from 'framer-motion';
import { useRef, useState } from 'react';
import { audio } from '../../audio/engine';
import { CorridorArt } from '../../scenes/Scenes';
import { Bust, NPC } from '../../ui/Bust';
import { CipherGlyph, CIPHER_NAMES } from '../../ui/Glyphs';
import { AnswerBox, Card, HoldTogether, journalData, partnerName, RuneTracer, type PuzzleProps } from './widgets';

const LETTER_TEXT = [
  'Dear Young Wizards,',
  'An unusual discovery has been made within the castle. A forgotten chamber has awakened after centuries of silence.',
  'Its entrance can only be unlocked by two people who trust one another.',
  'You have both been summoned.',
  'Your adventure begins tonight.',
];

function LetterView({ data, act, view }: PuzzleProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [light, setLight] = useState<{ x: number; y: number } | null>(null);
  const found = data.marks.filter((m: any) => m.found).length;
  const R = 15; // light radius in %
  const onMove = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    setLight({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };
  const mask = light ? `radial-gradient(circle at ${light.x}% ${light.y}%, black 0%, black 9%, transparent 17%)` : 'radial-gradient(circle at -50% -50%, black 0, transparent 1%)';
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1fr_300px]">
      <div
        ref={ref}
        className="parchment relative mx-auto w-full max-w-2xl touch-none select-none overflow-hidden rounded-sm px-8 py-10 md:px-14 md:py-14"
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setLight(null)}
      >
        {/* the visible letter */}
        <div className="font-hand text-lg leading-relaxed text-ink/85 md:text-xl">
          {LETTER_TEXT.map((l, i) => (
            <p key={i} className={i === 0 ? 'mb-4 text-xl md:text-2xl' : 'mb-4'}>{l}</p>
          ))}
          <p className="mt-6 text-right italic">— The Keeper of the Castle</p>
        </div>
        {/* darken outside the wand-light */}
        <div className="pointer-events-none absolute inset-0 transition-opacity" style={{ background: light ? `radial-gradient(circle at ${light.x}% ${light.y}%, transparent 0%, transparent 10%, rgba(40,25,10,0.22) 22%)` : 'transparent' }} />
        {/* hidden ink, revealed only inside the light */}
        <div className="absolute inset-0" style={{ WebkitMaskImage: mask, maskImage: mask }}>
          <p className="absolute left-[18%] top-[62%] rotate-[-4deg] font-hand text-base italic text-[#2a5bd0] md:text-lg">Seek the unicorn that grazes in thread.</p>
          {data.marks.map((m: any, i: number) =>
            m.found ? null : (
              <button
                key={i}
                aria-label="hidden sign"
                onClick={() => {
                  if (light && Math.hypot(light.x - m.x, light.y - m.y) < R) act({ type: 'find', index: i });
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 p-1 text-[#2a5bd0]"
                style={{ left: `${m.x}%`, top: `${m.y}%` }}
              >
                <CipherGlyph glyph={m.glyph} size={34} />
              </button>
            ),
          )}
        </div>
        {/* found signs glow permanently */}
        {data.marks.map((m: any, i: number) =>
          m.found ? (
            <motion.div key={i} initial={{ scale: 1.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-[#b8860b]" style={{ left: `${m.x}%`, top: `${m.y}%`, filter: 'drop-shadow(0 0 6px rgba(255,200,80,0.9))' }}>
              <CipherGlyph glyph={m.glyph} size={34} />
              <span className="absolute -right-3 -top-2 font-heading text-xs text-wine">{i + 1}</span>
            </motion.div>
          ) : null,
        )}
        {light && <div className="pointer-events-none absolute h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ left: `${light.x}%`, top: `${light.y}%`, background: 'radial-gradient(circle, rgba(255,250,220,0.35), transparent 65%)' }} />}
      </div>
      <Card>
        <p className="font-heading text-xs uppercase tracking-[0.25em] text-gold/80">Wand-light</p>
        <p className="mt-1 italic text-parchment/80">Move your wand (or finger) slowly over the parchment. Hidden ink glows where the light falls. Tap each sign you uncover.</p>
        <p className="mt-4 font-heading text-3xl text-gold-light">{found} / {data.marks.length}</p>
        <p className="text-sm italic text-parchment/60">hidden signs revealed</p>
        <div className="mt-3 flex flex-wrap gap-1">
          {data.marks.map((m: any, i: number) => (
            <span key={i} className={`grid h-9 w-9 place-items-center rounded border ${m.found ? 'border-gold/60 text-gold-light' : 'border-white/10 text-white/10'}`}>
              {m.found ? <CipherGlyph glyph={m.glyph} size={22} /> : '?'}
            </span>
          ))}
        </div>
        <p className={`mt-4 text-sm ${data.partnerDone ? 'text-emerald-300' : 'italic text-parchment/55'}`}>{data.partnerDone ? `✦ ${partnerName(view)} found something in the corridor.` : `${partnerName(view)} is searching the corridor…`}</p>
      </Card>
    </div>
  );
}

function CorridorSearch({ data, act, view }: PuzzleProps) {
  const [open, setOpen] = useState<string | null>(null);
  const table = journalData<Record<string, string>>(view, 'c1-cipher');
  const spot = data.spots.find((s: any) => s.id === open);
  return (
    <div className="relative">
      <div className="relative mx-auto aspect-[16/10] w-full max-w-5xl overflow-hidden rounded-lg border-2 border-gold/30 shadow-2xl">
        <CorridorArt />
        <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.6))' }} />
        {data.spots.map((s: any) => (
          <motion.button
            key={s.id}
            onClick={() => {
              setOpen(s.id);
              if (!s.text) act({ type: 'search', id: s.id });
              audio.sfx('tap');
            }}
            className="group absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${s.x}%`, top: `${s.y}%` }}
            whileHover={{ scale: 1.1 }}
            aria-label={s.label}
          >
            <span className={`block h-10 w-10 rounded-full border-2 md:h-14 md:w-14 ${s.text ? 'border-gold/40 bg-gold/10' : 'anim-pulse border-gold-light/80 bg-gold/20'}`} style={{ boxShadow: '0 0 24px rgba(242,215,141,0.35)' }} />
            <span className="pointer-events-none absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap rounded bg-black/75 px-2 py-0.5 font-heading text-[10px] uppercase tracking-wider text-gold-light opacity-90 md:text-xs md:opacity-0 md:group-hover:opacity-100">
              {s.label}
            </span>
          </motion.button>
        ))}
      </div>
      <AnimatePresence>
        {spot?.text && (
          <motion.div key={spot.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="parchment mx-auto mt-2 max-w-2xl rounded-md p-4">
            <p className="font-heading text-sm text-wine">{spot.label}</p>
            <p className="font-hand text-lg text-ink">{spot.text}</p>
          </motion.div>
        )}
      </AnimatePresence>
      {table && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="parchment mx-auto mt-4 max-w-2xl rounded-md p-4">
          <p className="mb-2 text-center font-heading text-sm uppercase tracking-[0.2em] text-wine">The Cipher of the Founders</p>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {Object.entries(table).map(([g, l]) => (
              <div key={g} className="flex flex-col items-center rounded border border-ink/20 bg-white/30 py-1">
                <CipherGlyph glyph={g} size={30} className="text-ink" />
                <span className="font-heading text-lg text-wine">{l}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-center text-sm italic text-ink/70">{data.partnerDone ? `${partnerName(view)} has uncovered all the hidden signs. Translate them together.` : `Waiting for ${partnerName(view)} to uncover the hidden signs on the letter…`}</p>
        </motion.div>
      )}
    </div>
  );
}

export function C1Letter(p: PuzzleProps) {
  return p.data.role === 'letter' ? <LetterView {...p} /> : <CorridorSearch {...p} />;
}

export function C1Password({ view, data, act }: PuzzleProps) {
  const signs = journalData<string[]>(view, 'c1-symbols');
  const table = journalData<Record<string, string>>(view, 'c1-cipher');
  return (
    <div className="grid items-center gap-6 lg:grid-cols-[auto_1fr]">
      <motion.div className="mx-auto" initial={{ rotate: -2, y: 30, opacity: 0 }} animate={{ rotate: 0, y: 0, opacity: 1 }} transition={{ type: 'spring', damping: 14 }}>
        <div className="rounded-sm p-3" style={{ background: 'linear-gradient(135deg,#8a6a2a,#f2d78d 30%,#8a6a2a 60%,#c9a24a)', boxShadow: '0 20px 50px rgba(0,0,0,0.6), inset 0 0 12px rgba(0,0,0,0.5)' }}>
          <div className="overflow-hidden rounded-sm" style={{ background: 'radial-gradient(circle at 50% 30%, #4a2a5a, #1a0f24)' }}>
            <Bust spec={NPC.lady} expression={data.attempts ? 'stern' : 'sly'} size={200} />
          </div>
        </div>
        <p className="mt-2 text-center font-heading text-xs uppercase tracking-[0.25em] text-gold/80">The Lady in Violet</p>
      </motion.div>
      <Card className="space-y-4">
        <p className="font-hand text-xl text-parchment md:text-2xl">"The password, my dears. {data.length} letters. Say it, and I shall let you pass."</p>
        {signs && (
          <div>
            <p className="mb-2 font-heading text-xs uppercase tracking-[0.2em] text-gold/80">The signs on your letter (in order) — describe them</p>
            <div className="flex flex-wrap gap-2">
              {signs.map((g, i) => (
                <div key={i} className="flex flex-col items-center rounded border border-gold/30 bg-black/30 px-2 py-1 text-gold-light">
                  <CipherGlyph glyph={g} size={34} />
                  <span className="text-[11px] italic text-parchment/60">{i + 1}. {CIPHER_NAMES[g]}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        {table && (
          <div>
            <p className="mb-2 font-heading text-xs uppercase tracking-[0.2em] text-gold/80">Your cipher — ask your partner for the signs</p>
            <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6">
              {Object.entries(table).map(([g, l]) => (
                <div key={g} className="flex items-center justify-center gap-1.5 rounded border border-gold/25 bg-black/30 py-1 text-gold-light">
                  <CipherGlyph glyph={g} size={22} />
                  <span className="font-heading">{l}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        <AnswerBox onSubmit={(text) => act({ type: 'answer', text })} label="Speak" placeholder="Password" attempts={data.attempts} />
      </Card>
    </div>
  );
}

export function C1Door({ view, data, act }: PuzzleProps) {
  const mineTraced = data.traced[view.you];
  const theirTraced = data.traced[view.you === 'A' ? 'B' : 'A'];
  const color = data.lock === 'silver' ? '#cfe0ff' : '#f2d78d';
  return (
    <div className="grid items-center gap-6 md:grid-cols-2">
      <Card className="flex flex-col items-center gap-3">
        <p className="font-heading text-xs uppercase tracking-[0.25em] text-gold/80">Your {data.lock} lock</p>
        <RuneTracer points={data.rune} done={mineTraced} onDone={() => act({ type: 'traced' })} color={color} />
        <p className="text-center italic text-parchment/70">{mineTraced ? 'Your rune glows. The lock is listening.' : 'Start at the glowing dot and sweep through every point in one stroke.'}</p>
        <p className={`text-sm ${theirTraced ? 'text-emerald-300' : 'text-parchment/50'}`}>{theirTraced ? `✦ ${partnerName(view)}’s rune is glowing too.` : `${partnerName(view)} is still tracing…`}</p>
      </Card>
      <Card className="flex flex-col items-center gap-3">
        <p className="font-heading text-xs uppercase tracking-[0.25em] text-gold/80">Cast together</p>
        <HoldTogether data={data} act={act} you={view.you} partnerName={partnerName(view)} disabled={!mineTraced || !theirTraced} />
      </Card>
    </div>
  );
}
