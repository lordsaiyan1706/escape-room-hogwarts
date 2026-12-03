import { AnimatePresence, motion } from 'framer-motion';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { audio } from '../audio/engine';

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'gold' | 'ghost' | 'ruby' | 'parchment'; size?: 'sm' | 'md' | 'lg' };

export function MagicButton({ variant = 'gold', size = 'md', className = '', children, onClick, disabled, ...rest }: BtnProps) {
  const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-6 py-2.5 text-sm', lg: 'px-9 py-3.5 text-base md:text-lg' };
  const variants = {
    gold: 'text-ink bg-gradient-to-b from-[#f7e3a6] via-[#d8b25c] to-[#9c7630] border-[#f9e7b5]/70 shadow-[0_0_24px_rgba(242,215,141,0.35),inset_0_1px_0_rgba(255,255,255,0.6)] hover:shadow-[0_0_38px_rgba(242,215,141,0.6),inset_0_1px_0_rgba(255,255,255,0.6)]',
    ruby: 'text-gold-light bg-gradient-to-b from-[#a3263f] via-[#7a1830] to-[#4e0d1d] border-gold/60 shadow-[0_0_20px_rgba(163,38,63,0.45)] hover:shadow-[0_0_32px_rgba(200,60,90,0.6)]',
    ghost: 'text-gold-light bg-white/[0.03] border-gold/45 hover:bg-gold/10 hover:border-gold/80',
    parchment: 'text-ink bg-parchment border-ink/30 hover:bg-[#f7ead0]',
  };
  return (
    <motion.button
      whileHover={disabled ? undefined : { scale: 1.035 }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      onMouseEnter={() => !disabled && audio.sfx('hover')}
      onClick={(e) => {
        if (disabled) return;
        audio.unlock();
        audio.sfx('click');
        onClick?.(e);
      }}
      disabled={disabled}
      className={`relative select-none rounded-md border font-heading font-semibold uppercase tracking-[0.18em] transition-shadow duration-300 disabled:cursor-not-allowed disabled:opacity-40 ${sizes[size]} ${variants[variant]} ${className}`}
      {...(rest as any)}
    >
      {children}
    </motion.button>
  );
}

export function IconButton({ label, onClick, children, active, badge, className = '' }: { label: string; onClick: () => void; children: ReactNode; active?: boolean; badge?: number | boolean; className?: string }) {
  return (
    <button
      aria-label={label}
      title={label}
      onClick={() => {
        audio.unlock();
        audio.sfx('click');
        onClick();
      }}
      className={`relative grid h-10 w-10 place-items-center rounded-full border transition md:h-11 md:w-11 ${active ? 'border-gold-light bg-gold/20 text-gold-light shadow-[0_0_14px_rgba(242,215,141,0.5)]' : 'border-gold/40 bg-night/60 text-gold-light/85 hover:border-gold hover:bg-gold/10 hover:text-gold-light'} ${className}`}
    >
      {children}
      {badge ? (
        <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-ruby px-1 text-[10px] font-bold text-white shadow">
          {typeof badge === 'number' ? badge : ''}
        </span>
      ) : null}
    </button>
  );
}

export function Panel({ children, className = '', title }: { children: ReactNode; className?: string; title?: ReactNode }) {
  return (
    <div className={`glass gold-frame rounded-xl p-5 md:p-7 ${className}`}>
      {title && <h2 className="mb-4 text-center font-heading text-lg uppercase tracking-[0.25em] text-gold-light md:text-xl">{title}</h2>}
      {children}
    </div>
  );
}

export function Ornament({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 20" className={`mx-auto h-4 w-48 text-gold ${className}`} aria-hidden>
      <path d="M0 10 H96 M144 10 H240" stroke="currentColor" strokeWidth="1" />
      <path d="M120 2 L128 10 L120 18 L112 10 Z" fill="currentColor" />
      <circle cx="104" cy="10" r="2.4" fill="currentColor" />
      <circle cx="136" cy="10" r="2.4" fill="currentColor" />
    </svg>
  );
}

export function Modal({ open, onClose, children, title, wide }: { open: boolean; onClose: () => void; children: ReactNode; title?: ReactNode; wide?: boolean }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-0 backdrop-blur-sm md:items-center md:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            role="dialog"
            aria-modal="true"
            className={`glass gold-frame relative max-h-[88vh] w-full overflow-y-auto rounded-t-2xl p-5 scrollbar-thin md:rounded-2xl md:p-7 ${wide ? 'md:max-w-4xl' : 'md:max-w-xl'}`}
            initial={{ y: 40, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', damping: 26, stiffness: 260 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button onClick={onClose} aria-label="Close" className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full text-gold-light/70 hover:bg-white/10 hover:text-gold-light">
              <Icon name="close" />
            </button>
            {title && (
              <div className="mb-4 pr-8">
                <h2 className="font-heading text-lg uppercase tracking-[0.22em] text-gold-light">{title}</h2>
                <Ornament className="!mx-0 mt-2" />
              </div>
            )}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const ICONS: Record<string, ReactNode> = {
  close: <path d="M6 6 L18 18 M18 6 L6 18" />,
  journal: <path d="M5 4 h11 a2 2 0 0 1 2 2 v14 H7 a2 2 0 0 1 -2 -2 Z M5 18 a2 2 0 0 1 2 -2 h11 M9 8 h6 M9 11 h5" />,
  bag: <path d="M5 9 h14 l-1 11 H6 Z M9 9 V7 a3 3 0 0 1 6 0 v2 M9 13 h6" />,
  hint: <path d="M12 3 a6 6 0 0 1 3.5 10.9 V17 h-7 v-3.1 A6 6 0 0 1 12 3 Z M9.5 20 h5 M12 7 v3 M12 12.5 v.5" />,
  map: <path d="M3 6 l6 -2 l6 2 l6 -2 v14 l-6 2 l-6 -2 l-6 2 Z M9 4 v14 M15 6 v14" />,
  heart: <path d="M12 20 C5 15 3 11 3 8.5 A4.5 4.5 0 0 1 12 6.5 A4.5 4.5 0 0 1 21 8.5 C21 11 19 15 12 20 Z" />,
  settings: <path d="M12 9 a3 3 0 1 0 0.01 0 Z M12 2 v3 M12 19 v3 M2 12 h3 M19 12 h3 M4.9 4.9 l2.1 2.1 M17 17 l2.1 2.1 M4.9 19.1 L7 17 M17 7 l2.1 -2.1" />,
  sound: <path d="M4 9 h4 l5 -4 v14 l-5 -4 H4 Z M16 8.5 a5 5 0 0 1 0 7 M18.5 6 a8.5 8.5 0 0 1 0 12" />,
  mute: <path d="M4 9 h4 l5 -4 v14 l-5 -4 H4 Z M16 9 l5 6 M21 9 l-5 6" />,
  pause: <path d="M8 5 v14 M16 5 v14" />,
  copy: <path d="M8 8 h11 v12 H8 Z M5 16 V4 h11" />,
  key: <path d="M8 15 a4 4 0 1 1 0.01 0 Z M11 12 L20 3 M17 6 l2 2 M15 8 l2 2" />,
  lens: <path d="M10 10 m-6 0 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0 M14.5 14.5 L21 21" />,
  check: <path d="M5 12 l5 5 L19 7" />,
  arrowLeft: <path d="M15 5 L8 12 L15 19" />,
  arrowRight: <path d="M9 5 L16 12 L9 19" />,
  star: <path d="M12 3 l2.6 5.6 6 .7 -4.5 4.1 1.2 6 -5.3 -3 -5.3 3 1.2 -6 -4.5 -4.1 6 -.7 Z" />,
  door: <path d="M6 21 V5 a6 6 0 0 1 12 0 v16 Z M3 21 h18 M14 13 v.5" />,
  user: <path d="M12 12 a4 4 0 1 0 0.01 0 Z M4 21 a8 8 0 0 1 16 0" />,
  link: <path d="M10 14 a4 4 0 0 0 5.7 0 l3 -3 a4 4 0 0 0 -5.7 -5.7 l-1 1 M14 10 a4 4 0 0 0 -5.7 0 l-3 3 a4 4 0 0 0 5.7 5.7 l1 -1" />,
};

export function Icon({ name, size = 20, className = '' }: { name: keyof typeof ICONS | string; size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {ICONS[name]}
    </svg>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block font-heading text-xs uppercase tracking-[0.2em] text-gold/90">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-sm italic text-parchment/55">{hint}</span>}
    </label>
  );
}

export const inputClass =
  'w-full rounded-md border border-gold/40 bg-night/70 px-4 py-2.5 text-lg text-parchment placeholder:text-parchment/30 outline-none transition focus:border-gold-light focus:shadow-[0_0_16px_rgba(242,215,141,0.3)]';
