import { motion } from 'framer-motion';
import { useState } from 'react';
import type { ClientView, JournalEntry } from '../../shared/protocol';
import { CHAPTERS } from '../../shared/protocol';
import { client } from '../net/client';
import { CipherGlyph, CIPHER_NAMES, Rune } from '../ui/Glyphs';
import { Icon, MagicButton, Modal } from '../ui/kit';

function EntryBody({ e }: { e: JournalEntry }) {
  switch (e.kind) {
    case 'cipher-table': {
      const t = e.data as Record<string, string>;
      return (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {Object.entries(t).map(([g, l]) => (
            <div key={g} className="flex items-center gap-2 rounded border border-ink/20 bg-white/30 px-2 py-1">
              <CipherGlyph glyph={g} size={28} className="text-ink" />
              <span className="font-heading text-xl text-wine">{l}</span>
            </div>
          ))}
        </div>
      );
    }
    case 'symbol-sequence':
      return (
        <div className="flex flex-wrap items-center gap-2">
          {(e.data as string[]).map((g, i) => (
            <div key={i} className="flex flex-col items-center">
              <CipherGlyph glyph={g} size={38} className="text-ink" />
              <span className="text-xs italic text-ink/60">{i + 1}. {CIPHER_NAMES[g]}</span>
            </div>
          ))}
        </div>
      );
    case 'recipe-half': {
      const lines = e.data as { numeral: string; text: string }[];
      const all = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
      return (
        <ol className="space-y-1.5 font-hand text-lg">
          {all.map((n) => {
            const l = lines.find((x) => x.numeral === n);
            return (
              <li key={n} className={l ? 'text-ink' : 'italic text-ink/35'}>
                <span className="mr-2 font-heading text-wine">{n}.</span>
                {l ? l.text : '— this part was torn away —'}
              </li>
            );
          })}
        </ol>
      );
    }
    case 'rune-primer': {
      const p = e.data as { runes: { id: string; letter: string }[]; special: { id: string; meaning: string } };
      return (
        <div>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
            {p.runes.map((r) => (
              <div key={r.id} className="flex items-center justify-center gap-2 rounded border border-ink/20 bg-white/30 py-1">
                <Rune id={r.id} size={30} className="text-ink" />
                <span className="font-heading text-lg text-wine">{r.letter}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-3 rounded border border-wine/30 bg-wine/10 p-2">
            <Rune id="bond" size={36} className="text-wine" />
            <p className="italic text-ink/80">{p.special.meaning}</p>
          </div>
        </div>
      );
    }
    case 'rune-page':
      return (
        <div className="flex flex-wrap gap-x-6 gap-y-3">
          {(e.data as string[][]).map((w, i) => (
            <div key={i} className="flex gap-1 rounded border-b border-ink/30 pb-1">
              {w.map((id, j) => <Rune key={j} id={id} size={30} className="text-ink" />)}
            </div>
          ))}
        </div>
      );
    case 'clues':
      return (
        <ul className="list-disc space-y-1 pl-5 font-hand text-lg text-ink">
          {(e.data as string[]).map((c) => <li key={c}>{c}</li>)}
        </ul>
      );
    default: {
      if (Array.isArray(e.data))
        return (
          <dl className="space-y-2">
            {(e.data as { name: string; text: string; lore: string }[]).map((g) => (
              <div key={g.name}>
                <dt className="font-heading text-wine">{g.name}</dt>
                <dd className="text-ink">{g.text} <em className="text-ink/65">{g.lore}</em></dd>
              </div>
            ))}
          </dl>
        );
      if ((e.data as any)?.rune)
        return (
          <div className="flex items-center gap-4">
            <Rune id="bond" size={52} className="text-wine" glow />
            <p className="whitespace-pre-line text-ink">{e.text}</p>
          </div>
        );
      return <p className="whitespace-pre-line text-ink">{e.text}</p>;
    }
  }
}

export function JournalPanel({ open, onClose, view }: { open: boolean; onClose: () => void; view: ClientView }) {
  const entries = [...view.journal].reverse();
  return (
    <Modal open={open} onClose={onClose} title="Your Journal" wide>
      <p className="mb-4 italic text-parchment/70">Everything you have discovered is copied here. Pages marked <span className="text-gold-light">only you</span> are hidden from your partner — read them aloud.</p>
      {entries.length === 0 && <p className="italic text-parchment/50">Nothing written yet.</p>}
      <div className="space-y-4">
        {entries.map((e) => (
          <motion.section key={e.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="parchment rounded-md p-4">
            <header className="mb-2 flex items-baseline justify-between gap-3">
              <h3 className="font-heading text-base text-wine">{e.title}</h3>
              <span className="shrink-0 font-heading text-[10px] uppercase tracking-[0.2em] text-ink/50">
                Ch. {e.chapter} · {e.private ? 'only you' : 'shared'}
              </span>
            </header>
            {e.kind && e.text && e.kind !== 'note' && <p className="mb-2 italic text-ink/70">{e.text}</p>}
            <EntryBody e={e} />
          </motion.section>
        ))}
      </div>
    </Modal>
  );
}

export function SatchelPanel({ open, onClose, view, onUse }: { open: boolean; onClose: () => void; view: ClientView; onUse?: (id: string) => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Shared Satchel">
      {view.inventory.length === 0 ? (
        <p className="italic text-parchment/60">Empty, for now. Anything either of you finds appears here for both of you.</p>
      ) : (
        <ul className="space-y-3">
          {view.inventory.map((it) => (
            <li key={it.id} className="flex items-center gap-4 rounded-lg border border-gold/30 bg-white/[0.03] p-3">
              <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-gold/50 bg-gold/10 text-gold-light">
                <Icon name={it.icon} size={28} />
              </div>
              <div className="flex-1">
                <p className="font-heading text-gold-light">{it.name}</p>
                <p className="italic text-parchment/70">{it.description}</p>
              </div>
              {onUse && (
                <MagicButton size="sm" onClick={() => onUse(it.id)}>
                  Use
                </MagicButton>
              )}
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}

export function MemoriesPanel({ open, onClose, view }: { open: boolean; onClose: () => void; view: ClientView }) {
  return (
    <Modal open={open} onClose={onClose} title="The Memory Book" wide>
      <p className="mb-4 italic text-parchment/70">Each chapter hides a glimmering memory. Find it — or finish the chapter — and it is written here.</p>
      <div className="grid gap-4 md:grid-cols-2">
        {CHAPTERS.map((c) => {
          const m = view.memories.find((x) => x.chapter === c.n);
          return m ? (
            <motion.article key={c.n} initial={{ opacity: 0, rotate: -1 }} animate={{ opacity: 1, rotate: 0 }} className="parchment rounded-md p-4">
              <p className="font-heading text-[10px] uppercase tracking-[0.25em] text-wine/80">Memory {c.n}</p>
              <h3 className="font-hand text-2xl text-ink">{m.title}</h3>
              {m.photo && <img src={m.photo} alt="" className="my-3 max-h-64 w-full rounded border-4 border-white object-cover shadow-md" loading="lazy" />}
              <p className="whitespace-pre-line text-lg leading-snug text-ink/90">{m.text}</p>
            </motion.article>
          ) : (
            <div key={c.n} className="grid min-h-32 place-items-center rounded-md border border-dashed border-gold/30 bg-black/20 p-4 text-center">
              <div>
                <Icon name="heart" className="mx-auto mb-2 text-gold/40" size={28} />
                <p className="font-heading text-xs uppercase tracking-[0.2em] text-parchment/40">Memory {c.n} — still hidden</p>
              </div>
            </div>
          );
        })}
      </div>
    </Modal>
  );
}

export function HintPanel({ open, onClose, view }: { open: boolean; onClose: () => void; view: ClientView }) {
  const step = view.step;
  const [confirm, setConfirm] = useState(false);
  if (!step) return null;
  const more = step.hints.length < step.hintCount;
  return (
    <Modal open={open} onClose={() => { setConfirm(false); onClose(); }} title="The Crystal Ball">
      <div className="mb-4 flex justify-center">
        <div className="anim-pulse h-24 w-24 rounded-full" style={{ background: 'radial-gradient(circle at 35% 30%, #fff, #b8d4ff 25%, #4a6fb8 60%, #1a2550 100%)', boxShadow: '0 0 40px rgba(150,190,255,0.5)' }} />
      </div>
      <p className="mb-1 font-heading text-sm text-gold-light">{step.title}</p>
      <p className="mb-4 italic text-parchment/75">{step.objective}</p>
      <ol className="space-y-3">
        {step.hints.map((h, i) => (
          <motion.li key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="rounded-lg border border-silver/30 bg-[#0d1838]/70 p-3">
            <span className="mr-2 font-heading text-xs uppercase tracking-[0.2em] text-silver/80">Hint {i + 1}</span>
            <span className="text-parchment">{h}</span>
          </motion.li>
        ))}
      </ol>
      <div className="mt-5 text-center">
        {more ? (
          confirm ? (
            <div className="space-y-3">
              <p className="italic text-parchment/70">{step.hints.length === 2 ? 'The last hint all but gives the answer. Are you sure?' : 'Both of you will see the hint.'}</p>
              <div className="flex justify-center gap-3">
                <MagicButton size="sm" onClick={() => { client.send({ t: 'hint', step: step.id }); setConfirm(false); }}>Reveal hint {step.hints.length + 1}</MagicButton>
                <MagicButton size="sm" variant="ghost" onClick={() => setConfirm(false)}>Not yet</MagicButton>
              </div>
            </div>
          ) : (
            <MagicButton onClick={() => setConfirm(true)}>Gaze into the ball ({step.hintCount - step.hints.length} left)</MagicButton>
          )
        ) : (
          <p className="italic text-parchment/60">The ball has shown all it knows for this puzzle.</p>
        )}
      </div>
    </Modal>
  );
}

export function MapPanel({ open, onClose, view }: { open: boolean; onClose: () => void; view: ClientView }) {
  return (
    <Modal open={open} onClose={onClose} title="Map of the Castle" wide>
      <div className="parchment relative overflow-hidden rounded-lg p-4 md:p-6">
        <svg viewBox="0 0 600 120" className="absolute inset-x-0 top-6 hidden h-24 w-full md:block" aria-hidden>
          <path d="M40 60 C120 10 180 110 260 60 S400 10 460 60 S560 100 580 60" stroke="#7a5a2a" strokeWidth="2" strokeDasharray="6 6" fill="none" />
        </svg>
        <ol className="relative grid gap-3 md:grid-cols-5">
          {CHAPTERS.map((c) => {
            const done = view.chaptersCompleted.includes(c.n);
            const current = view.chapter === c.n;
            return (
              <li key={c.n} className={`rounded-lg border p-3 text-center ${current ? 'border-wine bg-wine/10 shadow-[0_0_0_2px_rgba(122,24,48,0.3)]' : done ? 'border-ink/30 bg-white/30' : 'border-ink/15 bg-black/5 opacity-60'}`}>
                <div className={`mx-auto mb-2 grid h-10 w-10 place-items-center rounded-full border-2 ${done ? 'border-[#7a5a2a] bg-[#c9a24a] text-ink' : current ? 'border-wine bg-wine text-parchment' : 'border-ink/30 text-ink/40'}`}>
                  {done ? <Icon name="check" /> : current ? c.n : <Icon name="key" size={16} />}
                </div>
                <p className="font-heading text-[10px] uppercase tracking-[0.2em] text-ink/60">Chapter {c.n}</p>
                <p className="font-heading text-sm text-ink">{done || current ? c.title : 'Sealed'}</p>
                <p className="mt-1 text-sm italic text-ink/60">{done || current ? c.place : 'Unlocks as you go'}</p>
                {current && (
                  <ul className="mt-2 space-y-1 text-left text-sm">
                    {view.steps.map((s) => (
                      <li key={s.id} className={`flex items-center gap-1.5 ${s.done ? 'text-ink/50 line-through' : s.id === view.step?.id ? 'font-semibold text-wine' : 'text-ink/50'}`}>
                        <span>{s.done ? '✓' : s.id === view.step?.id ? '➤' : '·'}</span> {s.id === view.step?.id || s.done ? s.title : '???'}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </Modal>
  );
}
