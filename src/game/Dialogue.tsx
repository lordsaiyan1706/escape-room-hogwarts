import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { audio } from '../audio/engine';
import type { Line } from '../content/story';
import { Bust, NPC } from '../ui/Bust';

/** A character steps in, speaks a few lines with a typewriter reveal, then steps out. */
export function Dialogue({ lines, onDone }: { lines: Line[]; onDone: () => void }) {
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(0);
  const line = lines[i];
  const npc = NPC[line?.who ?? 'everhart'];
  const done = shown >= (line?.text.length ?? 0);

  useEffect(() => {
    setShown(0);
    if (!line) return;
    const t = window.setInterval(() => setShown((n) => (n >= line.text.length ? n : n + 2)), 22);
    return () => clearInterval(t);
  }, [i, line]);

  const next = () => {
    audio.sfx('page');
    if (!done) return setShown(line.text.length);
    if (i + 1 < lines.length) setI(i + 1);
    else onDone();
  };

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        next();
      }
      if (e.key === 'Escape') onDone();
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  });

  if (!line) return null;
  return (
    <motion.div className="fixed inset-0 z-40 flex items-end justify-center bg-gradient-to-t from-black/80 via-black/30 to-transparent p-3 md:p-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={next}>
      <div className="relative flex w-full max-w-4xl items-end gap-2 md:gap-6">
        <motion.div className="relative -mb-2 shrink-0" initial={{ x: -80, opacity: 0, scale: 0.9 }} animate={{ x: 0, opacity: 1, scale: 1 }} transition={{ type: 'spring', damping: 18, stiffness: 140 }}>
          <div className="absolute inset-x-0 bottom-4 top-6 rounded-full" style={{ background: 'radial-gradient(circle, rgba(242,215,141,0.28), transparent 65%)' }} />
          <Bust spec={npc} expression={line.expr} talking={!done} size={typeof window !== 'undefined' && window.innerWidth < 640 ? 96 : 170} />
        </motion.div>
        <motion.div className="parchment mb-2 flex-1 rounded-lg px-4 py-3 md:px-7 md:py-5" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 }}>
          <p className="font-heading text-xs uppercase tracking-[0.2em] text-wine md:text-sm">{npc.name}</p>
          {npc.title && <p className="-mt-0.5 text-sm italic text-ink/60">{npc.title}</p>}
          <AnimatePresence mode="wait">
            <motion.p key={i} className="mt-2 min-h-[4.5em] font-hand text-lg leading-snug text-ink md:text-2xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {line.text.slice(0, shown)}
              {!done && <span className="opacity-40">▍</span>}
            </motion.p>
          </AnimatePresence>
          <div className="mt-2 flex items-center justify-between">
            <button onClick={(e) => { e.stopPropagation(); onDone(); }} className="font-heading text-[11px] uppercase tracking-[0.2em] text-ink/50 hover:text-ink">
              Skip
            </button>
            <span className="font-heading text-[11px] uppercase tracking-[0.2em] text-wine/80">
              {i + 1}/{lines.length} · {done ? (i + 1 < lines.length ? 'tap to continue' : 'tap to begin') : '…'}
            </span>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
