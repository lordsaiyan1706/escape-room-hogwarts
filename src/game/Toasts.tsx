import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import type { ClientView, Fx } from '../../shared/protocol';
import { audio } from '../audio/engine';
import { client } from '../net/client';

interface Toast {
  id: number;
  tone: 'success' | 'fail' | 'info' | 'partner' | 'memory' | 'item';
  text: string;
}

let nextId = 1;

/** Listens to server effects: plays sounds and shows toasts. Also exposes a "burst" signal for success flashes. */
export function useFx(view: ClientView, onBurst: (tone: 'success' | 'fail') => void) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  useEffect(() => {
    const push = (tone: Toast['tone'], text: string, ms = 5200) => {
      const id = nextId++;
      setToasts((t) => [...t.slice(-1), { id, tone, text }]); // at most two at once, so they never bury the puzzle
      setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), ms);
    };
    const nameOf = (by?: string) => (by && by !== view.you ? view.players[by as 'A' | 'B']?.name : null);
    return client.onFx((fx: Fx) => {
      switch (fx.kind) {
        case 'sfx':
          audio.sfx(fx.sound);
          break;
        case 'success':
          audio.sfx('success');
          onBurst('success');
          if (fx.message) push('success', fx.message);
          break;
        case 'fail': {
          audio.sfx('fail');
          onBurst('fail');
          const who = nameOf(fx.by);
          push('fail', who ? `${who}: ${fx.message}` : fx.message, 6500);
          break;
        }
        case 'info': {
          const who = nameOf(fx.by);
          push('info', who ? `${who}: ${fx.message}` : fx.message);
          break;
        }
        case 'partner':
          push('partner', fx.message, 4200);
          break;
        case 'item':
          audio.sfx('item');
          push('item', `${fx.item.name} — added to your shared satchel.`);
          break;
        case 'memory':
          audio.sfx('memory');
          push('memory', 'A memory has been unlocked. Open the Memory Book (♥) to see it.', 7000);
          break;
        case 'hint':
          audio.sfx('chime');
          break;
        case 'step-complete':
          audio.sfx('unlock');
          onBurst('success');
          if (fx.message) push('success', fx.message, 7000);
          break;
        case 'chapter-complete':
          audio.sfx('chapter');
          break;
      }
    });
  }, [view.you, view.players, onBurst]);
  return toasts;
}

const TONE: Record<Toast['tone'], string> = {
  success: 'border-gold-light/70 bg-gradient-to-r from-[#3a2c0c]/95 to-[#1a1406]/95 text-gold-light',
  fail: 'border-ruby/80 bg-gradient-to-r from-[#4e0d1d]/95 to-[#2a0710]/95 text-parchment',
  info: 'border-silver/50 bg-[#0d1838]/95 text-parchment',
  partner: 'border-white/25 bg-black/80 text-parchment/90',
  memory: 'border-pink-300/70 bg-gradient-to-r from-[#5a1a3a]/95 to-[#2a0a1e]/95 text-pink-100',
  item: 'border-gold/60 bg-[#1f1a0a]/95 text-gold-light',
};

export function Toasts({ toasts }: { toasts: Toast[] }) {
  const [dismissed, setDismissed] = useState<number[]>([]);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-16 z-30 flex flex-col items-center gap-2 px-3 md:top-20" aria-live="polite">
      <AnimatePresence>
        {toasts
          .filter((t) => !dismissed.includes(t.id))
          .map((t) => (
            <motion.button
              key={t.id}
              type="button"
              layout
              initial={{ opacity: 0, y: -16, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10 }}
              onClick={() => setDismissed((d) => [...d.slice(-20), t.id])}
              title="Tap to close"
              className={`pointer-events-auto max-w-xl cursor-pointer rounded-lg border px-4 py-2.5 text-center text-base shadow-xl backdrop-blur md:text-lg ${TONE[t.tone]}`}
            >
              {t.text}
            </motion.button>
          ))}
      </AnimatePresence>
    </div>
  );
}
