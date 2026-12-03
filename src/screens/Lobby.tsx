import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import type { AvatarSpec, ClientView, House, PlayerPublic, Slot } from '../../shared/protocol';
import { CHAPTERS } from '../../shared/protocol';
import { audio } from '../audio/engine';
import { client } from '../net/client';
import { CommonRoom } from '../scenes/CommonRoom';
import { EYES, HAIR, HAIR_STYLES, PlayerAvatar, SKIN } from '../ui/Bust';
import { Crest, HOUSE_INFO } from '../ui/Crest';
import { Field, Icon, MagicButton, Ornament, inputClass } from '../ui/kit';

function Swatches({ colors, value, onChange, label }: { colors: string[]; value: number; onChange: (i: number) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {colors.map((c, i) => (
        <button key={c} role="radio" aria-checked={value === i} onClick={() => onChange(i)} className={`h-7 w-7 rounded-full border-2 transition ${value === i ? 'scale-110 border-gold-light shadow-[0_0_10px_rgba(242,215,141,0.7)]' : 'border-white/20 hover:border-gold/60'}`} style={{ background: c }} />
      ))}
    </div>
  );
}

function Editor({ me }: { me: PlayerPublic }) {
  const [name, setName] = useState(me.name);
  const [house, setHouse] = useState<House | null>(me.house);
  const [avatar, setAvatar] = useState<AvatarSpec>(me.avatar);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const t = setTimeout(() => client.send({ t: 'profile', name, house, avatar }), 250);
    return () => clearTimeout(t);
  }, [name, house, avatar]);
  const set = (p: Partial<AvatarSpec>) => setAvatar((a) => ({ ...a, ...p }));
  const disabled = me.ready;

  return (
    <div className={`space-y-4 ${disabled ? 'pointer-events-none opacity-60' : ''}`}>
      <Field label="Your wizarding name">
        <input value={name} maxLength={24} onChange={(e) => setName(e.target.value)} className={inputClass} placeholder="Your name" />
      </Field>
      <div>
        <span className="mb-1.5 block font-heading text-xs uppercase tracking-[0.2em] text-gold/90">Your house</span>
        <div className="grid grid-cols-4 gap-2">
          {(Object.keys(HOUSE_INFO) as House[]).map((h) => (
            <button key={h} onClick={() => { setHouse(h); audio.sfx('sparkle'); }} className={`flex flex-col items-center rounded-lg border p-1.5 transition ${house === h ? 'border-gold-light bg-gold/15 shadow-[0_0_14px_rgba(242,215,141,0.4)]' : 'border-white/10 hover:border-gold/50'}`} aria-pressed={house === h}>
              <Crest house={h} size={34} />
              <span className="mt-1 font-heading text-[10px] uppercase tracking-wider text-parchment/80">{HOUSE_INFO[h].name}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-3">
        <div className="col-span-2">
          <span className="mb-1.5 block font-heading text-xs uppercase tracking-[0.2em] text-gold/90">Hair</span>
          <div className="flex flex-wrap gap-1.5">
            {HAIR_STYLES.map((h, i) => (
              <button key={h} onClick={() => set({ hair: i })} className={`rounded border px-2.5 py-1 font-heading text-[11px] uppercase tracking-wider ${avatar.hair === i ? 'border-gold-light bg-gold/15 text-gold-light' : 'border-white/15 text-parchment/70 hover:border-gold/50'}`}>
                {h}
              </button>
            ))}
          </div>
        </div>
        <Swatches label="Hair colour" colors={HAIR} value={avatar.hairColor} onChange={(i) => set({ hairColor: i })} />
        <Swatches label="Skin tone" colors={SKIN} value={avatar.skin} onChange={(i) => set({ skin: i })} />
        <Swatches label="Eye colour" colors={EYES} value={avatar.eyes} onChange={(i) => set({ eyes: i })} />
        <label className="flex items-center gap-2 font-heading text-xs uppercase tracking-[0.18em] text-parchment/80">
          <input type="checkbox" checked={avatar.glasses} onChange={(e) => set({ glasses: e.target.checked })} className="h-4 w-4 accent-[#c9a24a]" /> Spectacles
        </label>
      </div>
    </div>
  );
}

function PlayerCard({ p, slot, you, children }: { p?: PlayerPublic; slot: Slot; you: boolean; children?: React.ReactNode }) {
  return (
    <motion.div layout className={`glass gold-frame flex flex-col rounded-xl p-4 md:p-6 ${you ? '' : 'md:mt-10'}`}>
      <div className="mb-3 flex items-center justify-between">
        <span className="font-heading text-xs uppercase tracking-[0.25em] text-gold/80">{you ? 'You' : 'Your partner'} · Player {slot === 'A' ? 'One' : 'Two'}</span>
        {p && <span className={`flex items-center gap-1.5 text-sm ${p.connected ? 'text-emerald-300' : 'text-parchment/50'}`}><span className={`h-2 w-2 rounded-full ${p.connected ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-white/30'}`} />{p.connected ? 'here' : 'away'}</span>}
      </div>
      {p ? (
        <>
          <div className="flex items-center gap-4">
            <motion.div key={JSON.stringify(p.avatar) + p.house} initial={{ scale: 0.9, opacity: 0.4 }} animate={{ scale: 1, opacity: 1 }} className="rounded-full bg-gradient-to-b from-gold/20 to-transparent p-1">
              <PlayerAvatar avatar={p.avatar} house={p.house} size={you ? 104 : 120} />
            </motion.div>
            <div>
              <p className="font-heading text-xl text-gold-light">{p.name}</p>
              <div className="mt-1 flex items-center gap-2">
                <Crest house={p.house} size={26} />
                <span className="italic text-parchment/70">{p.house ? HOUSE_INFO[p.house].trait : 'choosing a house…'}</span>
              </div>
              <p className={`mt-2 font-heading text-xs uppercase tracking-[0.2em] ${p.ready ? 'text-emerald-300' : 'text-parchment/50'}`}>{p.ready ? '✦ Ready' : 'Not ready yet'}</p>
            </div>
          </div>
          {children && <div className="mt-5">{children}</div>}
        </>
      ) : (
        <div className="grid flex-1 place-items-center py-10 text-center">
          <div>
            <motion.div className="mx-auto mb-4 h-16 w-16 rounded-full border border-dashed border-gold/50" animate={{ rotate: 360 }} transition={{ duration: 18, repeat: Infinity, ease: 'linear' }} />
            <p className="italic text-parchment/70">Waiting for your partner to join…</p>
          </div>
        </div>
      )}
    </motion.div>
  );
}

export function Lobby({ view, onSettings }: { view: ClientView; onSettings: () => void }) {
  const me = view.players[view.you]!;
  const otherSlot: Slot = view.you === 'A' ? 'B' : 'A';
  const other = view.players[otherSlot];
  const [copied, setCopied] = useState<'code' | 'link' | null>(null);
  const link = `${location.origin}/?room=${view.code}`;
  const bothReady = !!view.players.A?.ready && !!view.players.B?.ready;

  useEffect(() => {
    audio.play('lobby');
  }, []);

  const copy = async (what: 'code' | 'link') => {
    const text = what === 'code' ? view.code : link;
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      // Plain-http pages (e.g. a phone on the home network) have no clipboard API.
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
      document.body.appendChild(ta);
      ta.select();
      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
      ta.remove();
    }
    if (ok) {
      setCopied(what);
      setTimeout(() => setCopied(null), 1800);
    } else {
      window.prompt('Copy this and send it to your partner:', text);
    }
  };

  return (
    <div className="relative h-full w-full overflow-y-auto scrollbar-thin">
      <div className="fixed inset-0">
        <CommonRoom />
      </div>
      <div className="relative z-10 mx-auto max-w-5xl px-4 py-6 md:py-10">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="font-heading text-xs uppercase tracking-[0.35em] text-gold/80">The Tower Common Room</p>
            <h1 className="text-gold-gradient font-display text-2xl font-bold md:text-4xl">Prepare yourselves</h1>
          </div>
          <button onClick={onSettings} className="grid h-10 w-10 place-items-center rounded-full border border-gold/40 text-gold-light hover:bg-gold/10" aria-label="Settings">
            <Icon name="settings" />
          </button>
        </div>

        <div className="glass gold-frame mb-6 flex flex-col items-center gap-3 rounded-xl p-4 md:flex-row md:justify-between md:p-5">
          <div className="text-center md:text-left">
            <p className="font-heading text-xs uppercase tracking-[0.25em] text-gold/80">Your chamber code</p>
            <p className="font-heading text-4xl tracking-[0.35em] text-gold-light glow-text">{view.code}</p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <MagicButton size="sm" variant="ghost" onClick={() => copy('code')}>{copied === 'code' ? 'Copied!' : 'Copy code'}</MagicButton>
            <MagicButton size="sm" variant="ghost" onClick={() => copy('link')}>{copied === 'link' ? 'Copied!' : 'Copy invite link'}</MagicButton>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <PlayerCard p={me} slot={view.you} you>
            <Editor me={me} />
          </PlayerCard>
          <PlayerCard p={other} slot={otherSlot} you={false} />
        </div>

        <div className="mt-8 flex flex-col items-center gap-4">
          <AnimatePresence mode="wait">
            {bothReady ? (
              <motion.div key="go" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                <MagicButton size="lg" variant="ruby" onClick={() => { audio.sfx('cast'); client.send({ t: 'start' }); }}>
                  Begin the adventure
                </MagicButton>
              </motion.div>
            ) : (
              <motion.div key="ready" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <MagicButton size="lg" variant={me.ready ? 'ghost' : 'gold'} onClick={() => client.send({ t: 'ready', ready: !me.ready })}>
                  {me.ready ? 'Wait — I am not ready' : 'I am ready'}
                </MagicButton>
              </motion.div>
            )}
          </AnimatePresence>
          <p className="max-w-lg text-center italic text-parchment/65">
            {!other ? 'Send your partner the code or the invite link. They join from their own device.' : bothReady ? 'Either of you may begin. Make sure you can hear each other!' : 'When you are both ready, the adventure can begin.'}
          </p>
        </div>

        <div className="glass mt-10 rounded-xl p-5">
          <p className="mb-3 text-center font-heading text-xs uppercase tracking-[0.3em] text-gold/80">Five chapters await</p>
          <Ornament className="mb-4" />
          <ol className="grid gap-2 md:grid-cols-5">
            {CHAPTERS.map((c) => (
              <li key={c.n} className="rounded-lg border border-white/10 bg-black/20 p-3 text-center">
                <p className="font-heading text-xs text-gold/70">Chapter {c.n}</p>
                <p className="font-heading text-sm text-parchment/85">{c.n === 1 ? c.title : '— sealed —'}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="mt-6 text-center">
          <button onClick={() => client.leave()} className="font-heading text-xs uppercase tracking-[0.2em] text-parchment/40 hover:text-parchment/80">
            Leave this chamber
          </button>
        </div>
      </div>
    </div>
  );
}
