import { motion } from 'framer-motion';
import { useState } from 'react';
import { client, useClient } from '../net/client';
import { Castle, FloatingCandles, NightSky, Vignette } from '../scenes/common';
import { Field, Icon, MagicButton, Ornament, Panel, inputClass } from '../ui/kit';
import { Particles } from '../ui/Particles';
import { TitleCard } from './Intro';

export function MenuBackdrop() {
  return (
    <>
      <NightSky />
      <Castle />
      <FloatingCandles count={18} maxY={30} />
      <Particles kind="sparkles" density={0.5} />
      <Vignette />
    </>
  );
}

export function MainMenu({ onSettings, onSetup, initialCode }: { onSettings: () => void; onSetup: () => void; initialCode?: string }) {
  const snap = useClient();
  const [mode, setMode] = useState<'home' | 'join'>(initialCode ? 'join' : 'home');
  const [code, setCode] = useState(initialCode ?? '');
  const busy = snap.status === 'connecting';

  return (
    <div className="relative h-full w-full overflow-y-auto">
      <div className="fixed inset-0">
        <MenuBackdrop />
      </div>
      <div className="relative z-10 flex min-h-full flex-col items-center justify-center gap-8 px-5 py-10">
        <TitleCard compact />
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.8 }} className="w-full max-w-md">
          <Panel>
            {mode === 'home' ? (
              <div className="flex flex-col gap-4">
                {snap.session && (
                  <>
                    <MagicButton size="lg" variant="ruby" onClick={() => client.resume()} disabled={busy}>
                      Continue our adventure
                    </MagicButton>
                    <p className="-mt-2 text-center text-sm italic text-parchment/60">Chamber {snap.session.code}{snap.solo ? ' (solo)' : ''} — your progress is safe.</p>
                    <Ornament className="my-1" />
                  </>
                )}
                <MagicButton size="lg" onClick={() => client.create()} disabled={busy}>
                  Create a private chamber
                </MagicButton>
                <MagicButton size="lg" variant="ghost" onClick={() => setMode('join')}>
                  Join with a code
                </MagicButton>
                <p className="text-center text-base italic leading-snug text-parchment/65">
                  One of you creates the chamber and shares the code. Play on two separate devices — and stay on a call together. You will need to talk.
                </p>
                <Ornament className="my-1" />
                <MagicButton size="md" variant="ghost" onClick={() => client.createSolo()} disabled={busy}>
                  Play both parts (solo)
                </MagicButton>
                <p className="-mt-2 text-center text-sm italic leading-snug text-parchment/55">
                  Play both parts on this device and switch between them whenever you like.
                </p>
              </div>
            ) : (
              <form
                className="flex flex-col gap-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (code.trim().length >= 4) client.join(code.trim());
                }}
              >
                <Field label="Chamber code" hint="Six letters and numbers, from your partner's screen.">
                  <input
                    autoFocus
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))}
                    className={`${inputClass} text-center font-heading text-2xl tracking-[0.5em]`}
                    placeholder="ABC234"
                    inputMode="text"
                    autoCapitalize="characters"
                    autoComplete="off"
                  />
                </Field>
                <MagicButton size="lg" type="submit" disabled={code.length < 6 || busy}>
                  Enter the chamber
                </MagicButton>
                <button type="button" onClick={() => setMode('home')} className="mx-auto flex items-center gap-1 font-heading text-xs uppercase tracking-[0.2em] text-gold/80 hover:text-gold-light">
                  <Icon name="arrowLeft" size={14} /> Back
                </button>
              </form>
            )}
            {snap.error && (
              <p role="alert" className="mt-4 rounded border border-ruby/60 bg-ruby/15 px-3 py-2 text-center text-parchment">
                {snap.error}
              </p>
            )}
            {busy && <p className="mt-3 text-center text-sm italic text-gold/80">Opening the way…</p>}
          </Panel>
        </motion.div>
        <div className="flex gap-6 font-heading text-xs uppercase tracking-[0.2em] text-gold/70">
          <button onClick={onSettings} className="hover:text-gold-light">
            Sound &amp; settings
          </button>
          <button onClick={onSetup} className="hover:text-gold-light">
            Gift setup
          </button>
        </div>
      </div>
    </div>
  );
}
