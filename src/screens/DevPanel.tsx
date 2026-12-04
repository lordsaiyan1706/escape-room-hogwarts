import { useEffect, useState } from 'react';
import { CHAPTERS, type DevOp } from '../../shared/protocol';
import { client, useClient } from '../net/client';
import { MagicButton, inputClass } from '../ui/kit';

/** Password-protected tools for testing: solve puzzles, jump anywhere, restart. Changes the game for both players. */
export function DevPanel() {
  const snap = useClient();
  const [open, setOpen] = useState(() => client.devUnlocked());
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const unlocked = client.devUnlocked();
  const dev = snap.dev;
  const view = snap.view;

  // A reply came back: stop waiting.
  useEffect(() => setBusy(false), [dev?.n]);
  // Unlocked earlier in this tab but the step list is missing (e.g. after a refresh): fetch it.
  useEffect(() => {
    if (open && unlocked && !dev?.steps) client.dev('check');
  }, [open, unlocked, dev?.steps]);

  const run = (op: DevOp, arg?: string, confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(true);
    client.dev(op, arg);
  };

  if (!open)
    return (
      <div className="border-t border-gold/15 pt-3 text-center">
        <button onClick={() => setOpen(true)} className="font-heading text-[11px] uppercase tracking-[0.2em] text-parchment/35 hover:text-parchment/70">
          Developer mode
        </button>
      </div>
    );

  const status = dev && (
    <p className={`text-center text-sm italic ${dev.ok ? 'text-gold-light' : 'text-ruby'}`} role="status">
      {dev.message}
    </p>
  );

  if (!unlocked)
    return (
      <form
        className="space-y-3 border-t border-gold/20 pt-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!pw.trim()) return;
          setBusy(true);
          client.devUnlock(pw.trim());
          setPw('');
        }}
      >
        <p className="font-heading text-xs uppercase tracking-[0.2em] text-gold/90">Developer mode</p>
        <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Password" autoComplete="off" className={`${inputClass} text-center`} aria-label="Developer password" />
        <div className="flex justify-center gap-2">
          <MagicButton size="sm" type="submit" disabled={busy || !pw.trim()}>Unlock</MagicButton>
          <MagicButton size="sm" variant="ghost" type="button" onClick={() => setOpen(false)}>Cancel</MagicButton>
        </div>
        {status}
      </form>
    );

  const playing = view?.phase === 'playing';
  const current = playing ? view?.step?.id : null;
  const steps = dev?.steps ?? [];
  return (
    <div className="space-y-4 border-t border-gold/20 pt-4">
      <div className="flex items-center justify-between">
        <p className="font-heading text-xs uppercase tracking-[0.2em] text-gold/90">Developer mode</p>
        <button onClick={() => { client.devLock(); setOpen(false); }} className="font-heading text-[11px] uppercase tracking-[0.15em] text-parchment/50 hover:text-parchment">
          Lock
        </button>
      </div>
      {!view ? (
        <p className="text-center italic text-parchment/60">Create or join a chamber (or play solo) to use the developer tools.</p>
      ) : (
        <>
          <p className="text-center text-sm italic text-parchment/55">Changes apply to both players. Your partner sees a note each time.</p>
          <div className="grid grid-cols-2 gap-2">
            <MagicButton size="sm" disabled={busy || !playing} onClick={() => run('solve')}>Solve this puzzle</MagicButton>
            <MagicButton size="sm" variant="ghost" disabled={busy || !playing} onClick={() => run('hints')}>Show all hints</MagicButton>
            <MagicButton size="sm" variant="ghost" disabled={busy} onClick={() => run('memories')}>Unlock memories</MagicButton>
            <MagicButton size="sm" variant="ghost" disabled={busy} onClick={() => run('jump', 'finale')}>Skip to finale</MagicButton>
            <MagicButton size="sm" variant="ghost" disabled={busy} onClick={() => run('restart', undefined, 'Restart from chapter 1? All progress will be cleared.')}>Restart game</MagicButton>
            <MagicButton size="sm" variant="ghost" disabled={busy} onClick={() => run('lobby', undefined, 'Go back to the common room? All progress will be cleared.')}>Back to lobby</MagicButton>
          </div>
          <div>
            <p className="mb-2 font-heading text-xs uppercase tracking-[0.2em] text-gold/80">Jump to a puzzle</p>
            <div className="max-h-64 space-y-3 overflow-y-auto pr-1 scrollbar-thin">
              {CHAPTERS.map((ch) => (
                <div key={ch.n}>
                  <p className="mb-1 text-sm italic text-parchment/60">Chapter {ch.n} · {ch.title}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {steps
                      .filter((s) => s.chapter === ch.n)
                      .map((s) => (
                        <button
                          key={s.id}
                          disabled={busy}
                          onClick={() => run('jump', s.id)}
                          aria-current={s.id === current ? 'step' : undefined}
                          className={`rounded border px-2.5 py-1 text-sm transition disabled:opacity-40 ${s.id === current ? 'border-gold-light bg-gold/20 text-gold-light' : 'border-gold/30 text-parchment/80 hover:border-gold/70 hover:text-parchment'}`}
                        >
                          {s.title}
                        </button>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
      {status}
    </div>
  );
}
