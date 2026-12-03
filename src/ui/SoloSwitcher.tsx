import { useEffect } from 'react';
import type { Slot } from '../../shared/protocol';
import { audio } from '../audio/engine';
import { client, useClient } from '../net/client';
import { PlayerAvatar } from './Bust';

/** Solo mode: flip between Player 1's and Player 2's view of the chamber. */
export function SoloSwitcher() {
  const snap = useClient();
  const view = snap.view;

  // ` (backquote) also switches, when not typing.
  useEffect(() => {
    if (!snap.solo) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key !== '`' || t.closest('input, textarea')) return;
      e.preventDefault();
      client.switchTo(client.activeSlot() === 'A' ? 'B' : 'A');
      audio.sfx('page');
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [snap.solo]);

  if (!snap.solo || !view) return null;
  return (
    <div className="pointer-events-none fixed inset-y-0 left-1.5 z-[55] flex items-center md:left-3">
      <div className="pointer-events-auto flex flex-col items-center gap-1.5 rounded-full border border-gold/40 bg-night/85 p-1 shadow-[0_0_24px_rgba(0,0,0,0.5)] backdrop-blur" role="tablist" aria-label="Which player you are playing">
        {(['A', 'B'] as Slot[]).map((slot) => {
          const p = view.players[slot];
          const on = snap.active === slot;
          const name = p?.name || (slot === 'A' ? 'Player 1' : 'Player 2');
          return (
            <button
              key={slot}
              role="tab"
              aria-selected={on}
              aria-label={`Play as ${name}`}
              onClick={() => {
                client.switchTo(slot);
                audio.sfx('page');
              }}
              title={on ? `You are playing as ${name}` : `Switch to ${name} (or press \`)`}
              className={`group relative grid h-10 w-10 place-items-center rounded-full transition md:h-12 md:w-12 ${on ? 'bg-gold/25 shadow-[0_0_0_2px_rgba(242,215,141,0.9),0_0_18px_rgba(242,215,141,0.5)]' : 'opacity-55 grayscale-[40%] hover:opacity-100'}`}
            >
              <span className="grid h-full w-full place-items-center overflow-hidden rounded-full bg-black/40">
                {p ? <PlayerAvatar avatar={p.avatar} house={p.house} size={44} still /> : null}
              </span>
              <span className={`absolute -bottom-0.5 -right-0.5 grid h-4 w-4 place-items-center rounded-full border border-night font-heading text-[9px] font-bold ${on ? 'bg-gold-light text-ink' : 'bg-parchment/60 text-ink'}`}>{slot === 'A' ? 1 : 2}</span>
              <span className="pointer-events-none absolute left-full ml-2 hidden whitespace-nowrap rounded border border-gold/30 bg-night/95 px-2 py-1 font-heading text-[11px] tracking-[0.08em] text-gold-light group-hover:block">{on ? `Playing as ${name}` : `Switch to ${name}`}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
