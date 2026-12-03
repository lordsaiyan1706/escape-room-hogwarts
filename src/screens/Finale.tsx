import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import type { ClientView, FinaleView } from '../../shared/protocol';
import { audio } from '../audio/engine';
import { MemoriesPanel } from '../game/Panels';
import { client } from '../net/client';
import { FloatingCandles } from '../scenes/common';
import { Bust, NPC } from '../ui/Bust';
import { Fireworks } from '../ui/Fireworks';
import { MagicButton, Ornament } from '../ui/kit';
import { Particles } from '../ui/Particles';

const T = {
  doorOpen: 300,
  gold: 3200,
  light: 5000,
  figure: 7000,
  line1: [9000, 13600],
  line2: [15200, 21200],
  line3: [22600, 26600],
  fireworks: 22600,
  typo: 23400,
  figureOut: 30500,
  letter: 31500,
};
const CHAR_MS = 42;

function timeline(f: FinaleView) {
  const typingStart = T.letter + 1800;
  const letterEnd = typingStart + f.finalMessage.length * CHAR_MS;
  const photoAt = letterEnd + 1200;
  const end = (f.photo ? photoAt + 2500 : letterEnd + 1500) + 500;
  return { typingStart, letterEnd, photoAt, end };
}

function formatDate(d: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(d)) {
    const dt = new Date(d + 'T12:00:00');
    if (!isNaN(dt.getTime())) return dt.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
  }
  return d;
}

export function Finale({ view, preview, onExit }: { view: ClientView | null; preview?: FinaleView; onExit?: () => void }) {
  const f = preview ?? view!.finale!;
  const [t, setT] = useState(() => (preview ? -500 : client.serverNow() - f.startedAt));
  const [memOpen, setMemOpen] = useState(false);
  const fired = useRef(new Set<string>());
  const tl = timeline(f);
  const startRef = useRef(preview ? Date.now() + 500 : f.startedAt);

  useEffect(() => {
    startRef.current = preview ? Date.now() + 500 : f.startedAt;
    fired.current.clear();
  }, [f.startedAt, preview]);

  useEffect(() => {
    audio.play('silence');
    const i = window.setInterval(() => setT((preview ? Date.now() : client.serverNow()) - startRef.current), 80);
    return () => clearInterval(i);
  }, [preview]);

  // one-shot sounds & music at their moments (skipped if we join late)
  useEffect(() => {
    const once = (key: string, at: number, fn: () => void) => {
      if (t >= at && !fired.current.has(key)) {
        fired.current.add(key);
        if (t - at < 2500) fn();
      }
    };
    once('door', T.doorOpen, () => audio.sfx('door'));
    once('music', T.gold - 2000, () => audio.play('finale'));
    if (t > T.gold && !fired.current.has('musicLate')) {
      fired.current.add('musicLate');
      audio.play('finale');
    }
    once('light', T.light, () => audio.sfx('chime'));
    once('figure', T.figure, () => audio.sfx('memory'));
    once('l3', T.line3[0], () => audio.sfx('success'));
    once('letter', T.letter, () => audio.sfx('page'));
    once('photo', tl.photoAt, () => audio.sfx('sparkle'));
  }, [t, tl.photoAt]);

  const speaking = (t >= T.line1[0] && t < T.line1[1]) || (t >= T.line2[0] && t < T.line2[1]) || (t >= T.line3[0] && t < T.line3[0] + 2200);
  const subtitle = t >= T.line1[0] && t < T.line1[1] ? 0 : t >= T.line2[0] && t < T.line2[1] ? 1 : t >= T.line3[0] && t < T.line3[1] ? 2 : -1;
  const figureVisible = t >= T.figure && t < T.figureOut;
  const showTypo = t >= T.typo;
  const showLetter = t >= T.letter;
  const typed = Math.max(0, Math.floor((t - tl.typingStart) / CHAR_MS));
  const showPhoto = !!f.photo && t >= tl.photoAt;
  const ended = t >= tl.end;
  const expr = t >= T.line3[0] ? 'smile' : t >= T.line2[0] ? 'warm' : 'smile';
  const guide = { ...NPC.guide, name: f.speakerName };

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      {/* 1. the door of the chamber opens onto light */}
      <AnimatePresence>
        {t < T.gold + 1500 && (
          <motion.div className="absolute inset-0 z-[3] flex" exit={{ opacity: 0, transition: { duration: 1.5 } }}>
            <motion.div className="h-full w-1/2" style={{ background: 'linear-gradient(90deg,#07090f,#141826)', boxShadow: 'inset -6px 0 0 #3a4260' }} animate={{ x: t >= T.doorOpen ? '-100%' : '0%' }} transition={{ duration: 2.8, ease: [0.6, 0, 0.3, 1] }} />
            <motion.div className="h-full w-1/2" style={{ background: 'linear-gradient(270deg,#07090f,#141826)', boxShadow: 'inset 6px 0 0 #3a4260' }} animate={{ x: t >= T.doorOpen ? '100%' : '0%' }} transition={{ duration: 2.8, ease: [0.6, 0, 0.3, 1] }} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. the chamber becomes beautiful */}
      <motion.div className="absolute inset-0 z-0 isolate" initial={{ opacity: 0 }} animate={{ opacity: t >= T.doorOpen + 600 ? 1 : 0 }} transition={{ duration: 3 }}>
        <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 35%, #3a2a12 0%, #1a1020 45%, #07060d 100%)' }} />
        <motion.div className="absolute inset-0" animate={{ opacity: t >= T.gold ? 1 : 0 }} transition={{ duration: 4 }} style={{ background: 'radial-gradient(circle at 50% 40%, rgba(255,215,140,0.35), transparent 60%)' }} />
        <FloatingCandles count={36} seed={31} maxY={50} />
        {t >= T.gold && <Particles kind="gold" density={1.4} />}
        {t >= T.typo && <Particles kind="hearts" />}
      </motion.div>

      {/* 3. the light descends */}
      <AnimatePresence>
        {t >= T.light && t < T.figureOut + 1500 && (
          <motion.div key="pillar" className="pointer-events-none absolute left-1/2 top-0 z-[2] h-full w-[38rem] max-w-[90vw] -translate-x-1/2" initial={{ opacity: 0, scaleX: 0.1 }} animate={{ opacity: 1, scaleX: 1 }} exit={{ opacity: 0, transition: { duration: 2 } }} transition={{ duration: 2.4 }} style={{ background: 'linear-gradient(90deg, transparent, rgba(255,230,170,0.25) 35%, rgba(255,245,215,0.45) 50%, rgba(255,230,170,0.25) 65%, transparent)' }} />
        )}
        {t >= T.light && t < T.figure + 400 && (
          <motion.div key="orb" className="absolute left-1/2 z-[4] h-16 w-16 -translate-x-1/2 rounded-full" initial={{ top: '-10%', scale: 0.4 }} animate={{ top: '42%', scale: [0.4, 1, 6], opacity: [1, 1, 0] }} transition={{ duration: 2.4, times: [0, 0.7, 1] }} style={{ background: 'radial-gradient(circle, #fff, #ffe7a8 40%, transparent 70%)', boxShadow: '0 0 80px 30px rgba(255,220,150,0.6)' }} />
        )}
      </AnimatePresence>

      {/* 4. the guide appears */}
      <AnimatePresence>
        {figureVisible && (
          <motion.div
            key="figure"
            className="absolute left-1/2 z-[5] -translate-x-1/2"
            style={{ top: showTypo ? '30%' : '18%' }}
            initial={{ opacity: 0, scale: 0.7, filter: 'blur(14px) brightness(3)', y: 40 }}
            animate={{ opacity: 1, scale: showTypo ? 0.8 : 1, filter: 'blur(0px) brightness(1)', y: 0 }}
            exit={{ opacity: 0, scale: 0.9, filter: 'blur(12px) brightness(3)', y: -30, transition: { duration: 2 } }}
            transition={{ duration: 2.2, ease: 'easeOut' }}
          >
            <div className="absolute inset-0 -z-10 scale-150 rounded-full" style={{ background: 'radial-gradient(circle, rgba(255,225,150,0.55), transparent 65%)' }} />
            <motion.div animate={t >= T.line3[0] && t < T.line3[0] + 1600 ? { y: [0, -18, 0], rotate: [0, -3, 3, 0] } : { y: 0 }} transition={{ duration: 0.9 }}>
              <Bust spec={guide} expression={expr} talking={speaking} size={typeof window !== 'undefined' && window.innerWidth < 640 ? 190 : 260} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5. subtitles */}
      <div className="absolute inset-x-0 bottom-[8%] z-[8] flex justify-center px-6">
        <AnimatePresence mode="wait">
          {subtitle >= 0 && subtitle < 2 && (
            <motion.div key={subtitle} className="max-w-3xl text-center" initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }} transition={{ duration: 0.8 }}>
              <p className="mb-1 font-heading text-xs uppercase tracking-[0.35em] text-gold/90">{f.speakerName}</p>
              <p className="font-body text-2xl italic leading-snug text-[#fff8e6] [text-shadow:0_2px_12px_rgba(0,0,0,0.9),0_0_30px_rgba(255,210,140,0.35)] md:text-4xl">“{f.lines[subtitle]}”</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 6. HAPPY ANNIVERSARY */}
      <Fireworks active={t >= T.fireworks} className="z-[6]" />
      <AnimatePresence>
        {subtitle === 2 && !showTypo && (
          <motion.p key="shout" className="absolute inset-x-0 bottom-[10%] z-[8] text-center font-display text-3xl font-bold text-gold-light glow-text md:text-6xl" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
            {f.lines[2]}
          </motion.p>
        )}
      </AnimatePresence>

      <div className={`absolute inset-0 z-[9] overflow-y-auto ${showLetter ? '' : 'pointer-events-none'}`}>
        <div className={`flex min-h-full flex-col items-center px-4 pb-16 ${showLetter ? 'justify-start pt-8 md:pt-12' : 'justify-start pt-[8vh]'}`}>
          <AnimatePresence>
            {showTypo && (
              <motion.div key="typo" layout className="text-center" initial={{ opacity: 0, scale: 0.6, filter: 'blur(10px)' }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }} transition={{ duration: 2, ease: 'easeOut', layout: { duration: 1.6 } }}>
                <motion.h1 layout className={`text-gold-gradient font-display font-bold leading-none drop-shadow-[0_0_40px_rgba(255,215,140,0.55)] ${showLetter ? 'text-4xl md:text-6xl' : 'text-5xl md:text-8xl'}`}>
                  {f.headline}
                </motion.h1>
                <motion.p layout className="mt-3 font-hand text-2xl text-[#ffe9ef] md:text-4xl" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}>
                  {f.names[1]} <span className="text-pink-300">&amp;</span> {f.names[0]}
                </motion.p>
                {f.date && (
                  <motion.p layout className="mt-1 font-heading text-sm uppercase tracking-[0.4em] text-gold/90" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }}>
                    {formatDate(f.date)}
                  </motion.p>
                )}
                <Ornament className="mt-4" />
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {showLetter && (
              <motion.div key="letter" className="mt-8 grid w-full max-w-5xl items-start gap-8 md:grid-cols-[1fr_auto]" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <motion.div className="parchment rounded-sm px-6 py-8 md:px-12 md:py-12" initial={{ scaleY: 0.05, opacity: 0, y: 40 }} animate={{ scaleY: 1, opacity: 1, y: 0 }} transition={{ duration: 1.6, ease: 'easeOut' }} style={{ transformOrigin: 'top' }}>
                  <p className="min-h-[8em] whitespace-pre-line font-hand text-xl leading-relaxed text-ink md:text-[1.7rem]">
                    {f.finalMessage.slice(0, typed)}
                    {typed < f.finalMessage.length && t >= tl.typingStart && <span className="opacity-40">▍</span>}
                  </p>
                  {t >= tl.letterEnd + 400 && (
                    <motion.p className="mt-6 text-right font-hand text-2xl italic text-wine" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 1.2 }}>
                      {f.signature}
                      {f.signature && f.signedBy ? ',' : ''}
                      <br />
                      {f.signedBy}
                    </motion.p>
                  )}
                </motion.div>
                <AnimatePresence>
                  {showPhoto && (
                    <motion.figure key="photo" className="mx-auto w-64 rotate-2 bg-[#fbf8f0] p-3 pb-10 shadow-[0_20px_50px_rgba(0,0,0,0.6),0_0_40px_rgba(255,215,140,0.35)] md:w-80" initial={{ opacity: 0, y: -80, rotate: -12, scale: 0.8 }} animate={{ opacity: 1, y: 0, rotate: 3, scale: 1 }} transition={{ type: 'spring', damping: 12, stiffness: 70 }}>
                      <img src={f.photo} alt="" className="aspect-[4/5] w-full object-cover" />
                      {f.photoCaption && <figcaption className="mt-3 text-center font-hand text-xl text-ink">{f.photoCaption}</figcaption>}
                    </motion.figure>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {ended && (
              <motion.div className="mt-10 flex flex-wrap justify-center gap-3" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2 }}>
                {preview ? (
                  <MagicButton onClick={onExit}>Close preview</MagicButton>
                ) : (
                  <>
                    <MagicButton variant="ruby" onClick={() => setMemOpen(true)}>Open our Memory Book</MagicButton>
                    <MagicButton variant="ghost" onClick={() => client.send({ t: 'replay-finale' })}>Replay the ending</MagicButton>
                    <MagicButton variant="ghost" onClick={() => client.suspend()}>Return to the castle gates</MagicButton>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
          {ended && <p className="mt-8 font-heading text-[10px] uppercase tracking-[0.3em] text-parchment/40">The Enchanted Chamber · made with love</p>}
        </div>
      </div>

      {!ended && t > 2000 && (
        <button
          onClick={() => {
            startRef.current -= tl.end - t;
          }}
          className="absolute bottom-3 right-3 z-[10] rounded-full border border-white/15 bg-black/40 px-3 py-1 font-heading text-[10px] uppercase tracking-[0.2em] text-parchment/40 hover:text-parchment/80"
        >
          Skip to the end
        </button>
      )}
      {view && <MemoriesPanel open={memOpen} onClose={() => setMemOpen(false)} view={view} />}
    </div>
  );
}
