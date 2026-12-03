import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { audio } from '../audio/engine';
import { Castle, NightSky, Vignette } from '../scenes/common';
import { useSettings } from '../settings';
import { MagicButton } from '../ui/kit';
import { Particles } from '../ui/Particles';

const LETTER = [
  'Dear Young Wizards,',
  'An unusual discovery has been made within the castle. A forgotten chamber has awakened after centuries of silence.',
  'Its entrance can only be unlocked by two people who trust one another.',
  'You have both been summoned.',
  'Your adventure begins tonight.',
];

type Stage = 'gate' | 'owl' | 'envelope' | 'open' | 'letter' | 'title';

export function Owl({ flapping = true }: { flapping?: boolean }) {
  const { reducedMotion } = useSettings();
  const flap = flapping && !reducedMotion;
  return (
    <svg viewBox="0 0 220 160" className="h-full w-full overflow-visible" aria-hidden>
      <defs>
        <radialGradient id="owlBody" cx="50%" cy="35%" r="70%">
          <stop offset="0" stopColor="#fbf7ee" />
          <stop offset="1" stopColor="#c9bfa8" />
        </radialGradient>
      </defs>
      {/* far wing */}
      <motion.g style={{ originX: '110px', originY: '70px' }} animate={flap ? { rotate: [18, -42, 18] } : undefined} transition={{ duration: 0.55, repeat: Infinity, ease: 'easeInOut' }}>
        <path d="M110 70 Q60 10 4 26 Q40 40 52 58 Q30 60 18 74 Q60 72 110 84 Z" fill="#d9d1bd" />
        <path d="M40 36 Q70 44 96 66 M28 62 Q66 64 100 76" stroke="#a69c86" strokeWidth="1.5" fill="none" />
      </motion.g>
      {/* body */}
      <ellipse cx="118" cy="82" rx="34" ry="26" fill="url(#owlBody)" />
      <path d="M100 80 q6 4 12 0 M108 90 q6 4 12 0 M118 80 q6 4 12 0" stroke="#9c927c" strokeWidth="1.3" fill="none" />
      <path d="M150 82 L176 72 L172 92 Z" fill="#e8e1d0" />
      {/* head */}
      <circle cx="96" cy="64" r="22" fill="url(#owlBody)" />
      <circle cx="88" cy="62" r="7.5" fill="#f5b930" />
      <circle cx="104" cy="62" r="7.5" fill="#f5b930" />
      <circle cx="88" cy="62" r="3.6" fill="#120c06" />
      <circle cx="104" cy="62" r="3.6" fill="#120c06" />
      <circle cx="89.5" cy="60.5" r="1.2" fill="#fff" />
      <circle cx="105.5" cy="60.5" r="1.2" fill="#fff" />
      <path d="M93 68 L96 76 L99 68 Z" fill="#3a2a1a" />
      {/* talons & envelope */}
      <path d="M110 104 l-3 10 M120 106 l1 10" stroke="#5a4a32" strokeWidth="2.5" />
      <g transform="translate(96 112) rotate(-6)">
        <rect width="48" height="32" rx="2" fill="#efe0bd" stroke="#b89a62" />
        <path d="M0 0 L24 18 L48 0" fill="none" stroke="#b89a62" />
        <circle cx="24" cy="18" r="5" fill="#8e1a2c" />
      </g>
      {/* near wing */}
      <motion.g style={{ originX: '120px', originY: '74px' }} animate={flap ? { rotate: [-20, 46, -20] } : undefined} transition={{ duration: 0.55, repeat: Infinity, ease: 'easeInOut' }}>
        <path d="M120 74 Q160 6 216 14 Q182 32 170 50 Q196 50 210 64 Q166 66 124 88 Z" fill="#f3eee2" />
        <path d="M150 34 Q140 50 128 72 M180 46 Q154 58 130 80" stroke="#b7ad96" strokeWidth="1.5" fill="none" />
      </motion.g>
    </svg>
  );
}

function WaxSeal({ broken }: { broken: boolean }) {
  return (
    <div className="relative h-20 w-20">
      {[0, 1].map((half) => (
        <motion.svg
          key={half}
          viewBox="0 0 80 80"
          className="absolute inset-0"
          style={{ clipPath: half ? 'polygon(52% 0, 100% 0, 100% 100%, 46% 100%, 56% 62%, 44% 40%)' : 'polygon(0 0, 52% 0, 44% 40%, 56% 62%, 46% 100%, 0 100%)' }}
          animate={broken ? { x: half ? 46 : -46, y: 30, rotate: half ? 40 : -40, opacity: 0 } : { x: 0, y: 0, rotate: 0, opacity: 1 }}
          transition={{ duration: 0.9, ease: 'easeIn' }}
        >
          <defs>
            <radialGradient id={`wax${half}`} cx="40%" cy="35%" r="70%">
              <stop offset="0" stopColor="#c43a4e" />
              <stop offset="1" stopColor="#5e0d1c" />
            </radialGradient>
          </defs>
          <path d="M40 4 C52 2 58 10 68 12 C76 20 74 30 78 40 C76 52 70 58 68 68 C58 76 50 74 40 78 C28 76 22 70 12 68 C4 58 6 50 2 40 C4 28 10 22 12 12 C22 4 30 6 40 4 Z" fill={`url(#wax${half})`} />
          <circle cx="40" cy="40" r="22" fill="none" stroke="#e8a0a8" strokeOpacity="0.45" strokeWidth="2" />
          {/* two interlocking diamonds: the emblem of the Chamber */}
          <path d="M34 26 L42 40 L34 54 L26 40 Z M46 26 L54 40 L46 54 L38 40 Z" fill="none" stroke="#f6c9b8" strokeWidth="2.4" strokeLinejoin="round" />
        </motion.svg>
      ))}
      {!broken && <div className="anim-pulse pointer-events-none absolute -inset-3 rounded-full" style={{ boxShadow: '0 0 30px 8px rgba(255,190,120,0.35)' }} />}
    </div>
  );
}

function InkLine({ text, delay, className = '' }: { text: string; delay: number; className?: string }) {
  const words = text.split(' ');
  return (
    <p className={className}>
      {words.map((w, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={{ opacity: 0, filter: 'blur(6px)', y: 4 }}
          animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
          transition={{ delay: delay + i * 0.13, duration: 0.7 }}
        >
          {w}&nbsp;
        </motion.span>
      ))}
    </p>
  );
}

export function TitleCard({ compact = false }: { compact?: boolean }) {
  return (
    <div className="text-center">
      <motion.div initial={{ opacity: 0, letterSpacing: '0.5em' }} animate={{ opacity: 1, letterSpacing: '0.12em' }} transition={{ duration: 2.2, ease: 'easeOut' }}>
        <h1 className={`text-gold-gradient font-display font-bold leading-tight drop-shadow-[0_0_30px_rgba(242,215,141,0.35)] ${compact ? 'text-3xl md:text-5xl' : 'text-4xl md:text-7xl'}`}>
          The Enchanted
          <br />
          Chamber
        </h1>
      </motion.div>
      <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2, duration: 1.4 }} className={`mt-3 font-body italic text-parchment/85 ${compact ? 'text-lg' : 'text-xl md:text-2xl'}`}>
        A Magical Adventure for Two
      </motion.p>
    </div>
  );
}

export function Intro({ onDone }: { onDone: () => void }) {
  const [stage, setStage] = useState<Stage>('gate');
  const { reducedMotion } = useSettings();
  const timers = useRef<number[]>([]);
  const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, reducedMotion ? ms * 0.5 : ms));

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const begin = () => {
    audio.unlock();
    audio.play('menu');
    setStage('owl');
    at(300, () => audio.sfx('wingflap'));
    at(1300, () => audio.sfx('owl'));
    at(2400, () => audio.sfx('wingflap'));
    at(4200, () => setStage('envelope'));
    at(6400, () => {
      audio.sfx('seal');
      setStage('open');
    });
    at(8000, () => {
      audio.sfx('page');
      setStage('letter');
    });
    at(8000 + 17500, () => setStage('title'));
  };

  const skip = () => {
    timers.current.forEach(clearTimeout);
    audio.unlock();
    audio.play('menu');
    setStage('title');
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      <AnimatePresence>
        {stage !== 'gate' && (
          <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 2.5 }}>
            <NightSky />
            <motion.div className="absolute inset-0" animate={stage === 'letter' || stage === 'open' ? { scale: 1.08, filter: 'blur(3px) brightness(0.6)' } : { scale: 1, filter: 'blur(0px) brightness(1)' }} transition={{ duration: 3 }}>
              <Castle />
            </motion.div>
            <Particles kind="sparkles" density={0.6} />
            <Vignette />
          </motion.div>
        )}
      </AnimatePresence>

      {stage === 'gate' && (
        <button onClick={begin} className="absolute inset-0 grid place-items-center text-center" aria-label="Begin">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0.6, 1] }} transition={{ duration: 3, times: [0, 0.4, 0.7, 1] }}>
            <p className="font-heading text-sm uppercase tracking-[0.5em] text-gold/80">An owl is on its way</p>
            <p className="mt-6 font-body text-lg italic text-parchment/60">Touch anywhere to begin — sound on, if you can</p>
            <motion.div className="mx-auto mt-8 h-2 w-2 rounded-full bg-gold-light" animate={{ opacity: [0.2, 1, 0.2], scale: [1, 1.6, 1] }} transition={{ duration: 2, repeat: Infinity }} />
          </motion.div>
        </button>
      )}

      {/* the owl crosses the sky */}
      {stage === 'owl' && (
        <motion.div
          className="absolute h-28 w-40 md:h-40 md:w-56"
          initial={{ left: '-20%', top: '55%', rotate: -8 }}
          animate={{ left: ['-20%', '30%', '62%', '110%'], top: ['55%', '30%', '38%', '18%'], rotate: [-8, -4, 2, -10] }}
          transition={{ duration: 4.4, ease: 'easeInOut' }}
        >
          <Owl />
        </motion.div>
      )}

      {/* the envelope, dropped by the owl */}
      <AnimatePresence>
        {(stage === 'envelope' || stage === 'open') && (
          <motion.div
            key="env"
            className="absolute left-1/2 top-1/2"
            initial={{ x: '-50%', y: '-260%', rotate: -30, scale: 0.4, opacity: 0 }}
            animate={{ x: '-50%', y: '-50%', rotate: [-30, 12, -4, 0], scale: 1, opacity: 1 }}
            exit={{ opacity: 0, scale: 1.1, transition: { duration: 0.6 } }}
            transition={{ duration: 1.8, ease: 'easeOut' }}
          >
            <div className="parchment relative h-48 w-72 rounded-md md:h-56 md:w-96" style={{ perspective: 800 }}>
              <motion.div
                className="absolute inset-x-0 top-0 h-1/2 origin-top"
                style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)', background: 'linear-gradient(#e6d3a5, #d4bb85)', transformStyle: 'preserve-3d' }}
                animate={stage === 'open' ? { rotateX: 180 } : { rotateX: 0 }}
                transition={{ delay: 0.7, duration: 0.9 }}
              />
              <p className="absolute bottom-6 left-0 right-0 text-center font-hand text-lg text-ink/80">To the two who were summoned</p>
              <div className="absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2">
                <WaxSeal broken={stage === 'open'} />
              </div>
              {stage === 'open' && <Particles kind="gold" density={0.25} />}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* the letter unfolds */}
      <AnimatePresence>
        {stage === 'letter' && (
          <motion.div key="letter" className="absolute inset-0 flex items-center justify-center p-4" exit={{ opacity: 0, y: -40, transition: { duration: 1.2 } }}>
            <motion.div
              className="parchment w-full max-w-2xl rounded-sm px-7 py-8 md:px-14 md:py-12"
              initial={{ scaleY: 0.05, scaleX: 0.7, opacity: 0, y: 80 }}
              animate={{ scaleY: [0.05, 0.35, 0.35, 1], scaleX: [0.7, 0.85, 1, 1], opacity: 1, y: 0 }}
              transition={{ duration: 1.6, times: [0, 0.35, 0.6, 1], ease: 'easeOut' }}
              style={{ transformOrigin: 'center' }}
            >
              <div className="pointer-events-none absolute inset-x-0 top-1/3 h-px bg-ink/10" />
              <div className="pointer-events-none absolute inset-x-0 top-2/3 h-px bg-ink/10" />
              <div className="font-hand text-[1.15rem] leading-relaxed text-ink md:text-[1.45rem]">
                <InkLine text={LETTER[0]} delay={1.6} className="mb-4 text-xl md:text-2xl" />
                <InkLine text={LETTER[1]} delay={3.0} className="mb-4" />
                <InkLine text={LETTER[2]} delay={6.6} className="mb-4" />
                <InkLine text={LETTER[3]} delay={9.4} className="mb-4" />
                <InkLine text={LETTER[4]} delay={11.4} className="mb-2 italic" />
              </div>
              <motion.div className="mt-6 flex items-center justify-end gap-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 13.6, duration: 1.5 }}>
                <span className="font-hand italic text-ink/75">— The Keeper of the Castle</span>
                <svg viewBox="0 0 40 40" className="h-10 w-10">
                  <circle cx="20" cy="20" r="18" fill="#8e1a2c" />
                  <path d="M17 12 L21 20 L17 28 L13 20 Z M23 12 L27 20 L23 28 L19 20 Z" fill="none" stroke="#f6c9b8" strokeWidth="1.6" />
                </svg>
              </motion.div>
            </motion.div>
            <Particles kind="dust" density={0.8} />
          </motion.div>
        )}
      </AnimatePresence>

      {stage === 'title' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-10 p-6">
          <Particles kind="gold" density={0.4} />
          <TitleCard />
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.4, duration: 1 }}>
            <MagicButton size="lg" onClick={onDone}>
              Start Adventure
            </MagicButton>
          </motion.div>
        </div>
      )}

      {stage !== 'gate' && stage !== 'title' && (
        <button onClick={skip} className="absolute right-4 top-4 z-10 rounded-full border border-gold/40 bg-black/40 px-4 py-1.5 font-heading text-xs uppercase tracking-[0.25em] text-gold-light/80 hover:bg-gold/10">
          Skip intro
        </button>
      )}
    </div>
  );
}
