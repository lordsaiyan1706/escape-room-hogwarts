import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ClientView, Slot } from '../../shared/protocol';
import { CHAPTERS } from '../../shared/protocol';
import { audio, type ThemeName } from '../audio/engine';
import { CHAPTER_EPIGRAPH, ORB_POS, SCENE_FOR_STEP, STEP_DIALOGUE, THEME_FOR_CHAPTER } from '../content/story';
import { client, useClient } from '../net/client';
import { Scene } from '../scenes/Scenes';
import { SettingsPanel } from '../screens/SettingsPanel';
import { useSettings } from '../settings';
import { PlayerAvatar } from '../ui/Bust';
import { Icon, IconButton, MagicButton, Ornament } from '../ui/kit';
import { Dialogue } from './Dialogue';
import { HintPanel, JournalPanel, MapPanel, MemoriesPanel, SatchelPanel } from './Panels';
import { PUZZLES } from './puzzles';
import { Toasts, useFx } from './Toasts';

type PanelName = 'journal' | 'satchel' | 'memories' | 'hint' | 'map' | 'settings' | null;

const seenKey = (code: string, id: string) => `ec.seen.${code}.${id}`;

function ChapterCard({ chapter, onDone }: { chapter: number; onDone: () => void }) {
  const c = CHAPTERS[chapter - 1];
  useEffect(() => {
    audio.sfx('footsteps');
    const t = setTimeout(onDone, 5200);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <motion.div className="fixed inset-0 z-[45] grid place-items-center bg-black/85 p-6 text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 1.2 } }} onClick={onDone}>
      <div>
        <motion.p className="font-heading text-sm uppercase tracking-[0.5em] text-gold/80" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          Chapter {['One', 'Two', 'Three', 'Four', 'Five'][chapter - 1]}
        </motion.p>
        <motion.h2 className="text-gold-gradient mt-3 font-display text-3xl font-bold md:text-6xl" initial={{ opacity: 0, letterSpacing: '0.4em' }} animate={{ opacity: 1, letterSpacing: '0.06em' }} transition={{ delay: 0.6, duration: 1.8 }}>
          {c.title}
        </motion.h2>
        <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 1.2, duration: 1 }}>
          <Ornament className="mt-5" />
        </motion.div>
        <motion.p className="mt-4 font-body text-xl italic text-parchment/80" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8, duration: 1 }}>
          {CHAPTER_EPIGRAPH[chapter]}
        </motion.p>
        <motion.p className="mt-2 font-heading text-xs uppercase tracking-[0.3em] text-parchment/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.4 }}>
          {c.place}
        </motion.p>
      </div>
    </motion.div>
  );
}

function PlayerChip({ view, slot }: { view: ClientView; slot: Slot }) {
  const p = view.players[slot];
  if (!p) return null;
  const you = slot === view.you;
  return (
    <div className={`flex items-center gap-2 rounded-full border bg-night/70 py-0.5 pl-0.5 pr-3 ${you ? 'border-gold/50' : 'border-white/20'}`} title={`${p.name}${you ? ' (you)' : ''}`}>
      <div className="relative h-9 w-9 overflow-hidden rounded-full bg-gradient-to-b from-gold/25 to-transparent">
        <div className="absolute -left-[14px] -top-[12px]">
          <PlayerAvatar avatar={p.avatar} house={p.house} size={62} still />
        </div>
      </div>
      <div className="hidden leading-tight sm:block">
        <p className="max-w-24 truncate font-heading text-xs text-gold-light">{p.name}</p>
        <p className={`flex items-center gap-1 text-[11px] ${p.connected ? (p.paused ? 'text-amber-300' : 'text-emerald-300') : 'text-parchment/45'}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${p.connected ? (p.paused ? 'bg-amber-300' : 'bg-emerald-400') : 'bg-white/30'}`} />
          {you ? 'you' : p.connected ? (p.paused ? 'paused' : 'connected') : 'away'}
        </p>
      </div>
      <span className={`h-2 w-2 rounded-full sm:hidden ${p.connected ? 'bg-emerald-400' : 'bg-white/30'}`} />
    </div>
  );
}

function MemoryOrb({ chapter }: { chapter: number }) {
  const pos = ORB_POS[chapter];
  return (
    <motion.button
      aria-label="A faint golden glimmer"
      className="absolute z-[5] grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center"
      style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
      onClick={() => {
        audio.sfx('sparkle');
        client.send({ t: 'orb', chapter });
      }}
      whileHover={{ scale: 1.4 }}
    >
      <motion.span className="block h-3 w-3 rounded-full bg-[#ffe7a8]" style={{ boxShadow: '0 0 10px 4px rgba(255,220,140,0.55)' }} animate={{ opacity: [0.15, 0.7, 0.15], scale: [0.8, 1.15, 0.8] }} transition={{ duration: 3.2, repeat: Infinity }} />
    </motion.button>
  );
}

export function Game({ view }: { view: ClientView }) {
  const snap = useClient();
  const { reducedMotion } = useSettings();
  const [panel, setPanel] = useState<PanelName>(null);
  const [activeItem, setActiveItem] = useState<string | null>(null);
  const [chapterCard, setChapterCard] = useState<number | null>(() => (localStorage.getItem(seenKey(view.code, `ch${view.chapter}`)) ? null : view.chapter));
  const [dialogueFor, setDialogueFor] = useState<string | null>(null);
  const [burst, setBurst] = useState<{ tone: 'success' | 'fail'; n: number } | null>(null);
  const onBurst = useCallback((tone: 'success' | 'fail') => setBurst((b) => ({ tone, n: (b?.n ?? 0) + 1 })), []);
  const toasts = useFx(view, onBurst);
  const step = view.step;
  const partnerSlot: Slot = view.you === 'A' ? 'B' : 'A';
  const partner = view.players[partnerSlot];

  // music follows the chapter
  useEffect(() => {
    audio.play(THEME_FOR_CHAPTER[Math.min(5, view.chapter) - 1] as ThemeName);
  }, [view.chapter]);

  // chapter title card when a new chapter starts
  useEffect(() => {
    const k = seenKey(view.code, `ch${view.chapter}`);
    if (!localStorage.getItem(k)) setChapterCard(view.chapter);
  }, [view.chapter, view.code]);

  // dialogue when a new step starts (once per device)
  useEffect(() => {
    if (!step || chapterCard) return;
    const k = seenKey(view.code, step.id);
    if (!localStorage.getItem(k) && STEP_DIALOGUE[step.id]) setDialogueFor(step.id);
  }, [step?.id, chapterCard, view.code]);

  // tell the partner when we are in the pause menu
  useEffect(() => {
    client.send({ t: 'presence', paused: panel === 'settings' });
  }, [panel]);

  useEffect(() => {
    if (!burst) return;
    const t = setTimeout(() => setBurst(null), 900);
    return () => clearTimeout(t);
  }, [burst]);

  const act = useCallback((action: unknown) => step && client.act(step.id, action), [step?.id]);
  const Puzzle = step ? PUZZLES[step.id] : null;
  const scene = step ? SCENE_FOR_STEP[step.id] : 'chamber';
  const doneSteps = view.steps.filter((s) => s.done).length;
  const canUse = step?.id === 'c4_search';

  const sceneMotion = useMemo(
    () =>
      reducedMotion
        ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.8 } }
        : {
            initial: { opacity: 0, scale: 1.15, filter: 'blur(10px)' },
            animate: { opacity: 1, scale: 1, filter: 'blur(0px)' },
            exit: { opacity: 0, scale: 0.94, filter: 'blur(6px)' },
            transition: { duration: 1.6, ease: [0.22, 1, 0.36, 1] as any },
          },
    [reducedMotion],
  );

  return (
    <div className="relative h-full w-full overflow-hidden">
      <AnimatePresence mode="sync">
        <motion.div key={scene} className="absolute inset-0" {...sceneMotion}>
          <Scene name={scene} />
        </motion.div>
      </AnimatePresence>
      {!view.orbFound && view.chapter <= 5 && <MemoryOrb chapter={view.chapter} />}

      {/* top bar */}
      <header className="absolute inset-x-0 top-0 z-20 flex items-center gap-2 bg-gradient-to-b from-black/85 to-transparent px-2 pb-6 pt-2 md:gap-4 md:px-5 md:pt-3">
        <div className="min-w-0 flex-1">
          <p className="truncate font-heading text-[10px] uppercase tracking-[0.25em] text-gold/80 md:text-xs">
            Chapter {view.chapter} · {CHAPTERS[view.chapter - 1]?.title}
          </p>
          <div className="flex items-center gap-2">
            <h1 className="truncate font-heading text-sm text-gold-light md:text-lg">{step?.title}</h1>
            <div className="hidden items-center gap-1 sm:flex" aria-label={`Step ${doneSteps + 1} of ${view.steps.length}`}>
              {view.steps.map((s) => (
                <span key={s.id} className={`h-1.5 w-4 rounded-full ${s.done ? 'bg-gold' : s.id === step?.id ? 'bg-gold-light shadow-[0_0_6px_#f2d78d]' : 'bg-white/20'}`} />
              ))}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <PlayerChip view={view} slot={view.you} />
          <PlayerChip view={view} slot={partnerSlot} />
        </div>
        <nav className="flex items-center gap-1 md:gap-1.5">
          <IconButton label="Journal" onClick={() => setPanel('journal')} badge={view.journal.length ? undefined : false}>
            <Icon name="journal" />
          </IconButton>
          <IconButton label="Satchel" onClick={() => setPanel('satchel')} badge={view.inventory.length || false} active={!!activeItem}>
            <Icon name="bag" />
          </IconButton>
          <IconButton label="Hints" onClick={() => setPanel('hint')} className="hidden sm:grid">
            <Icon name="hint" />
          </IconButton>
          <IconButton label="Memory book" onClick={() => setPanel('memories')} badge={view.memories.length || false} className="hidden sm:grid">
            <Icon name="heart" />
          </IconButton>
          <IconButton label="Map" onClick={() => setPanel('map')} className="hidden md:grid">
            <Icon name="map" />
          </IconButton>
          <IconButton label="Pause menu" onClick={() => setPanel('settings')}>
            <Icon name="pause" />
          </IconButton>
        </nav>
      </header>

      {/* connection banners */}
      <AnimatePresence>
        {(snap.status === 'reconnecting' || (partner && !partner.connected) || !partner) && (
          <motion.div initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -30, opacity: 0 }} className="absolute inset-x-0 top-14 z-20 flex justify-center px-3 md:top-16">
            <div className="rounded-full border border-amber-300/50 bg-black/80 px-4 py-1.5 text-center text-sm text-amber-100">
              {snap.status === 'reconnecting' ? 'Reconnecting to the castle… your progress is safe.' : `Waiting for ${partner?.name ?? 'your partner'} to return… they can rejoin from the same device at any time.`}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* puzzle stage */}
      <main className="absolute inset-0 z-10 overflow-y-auto overflow-x-hidden px-2 pb-44 pt-20 scrollbar-thin md:px-6 md:pb-36 md:pt-24">
        {step && Puzzle && (
          <AnimatePresence mode="wait">
            <motion.div key={step.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.7, delay: 0.3 }} className="mx-auto w-full max-w-6xl">
              <Puzzle view={view} data={step.data} act={act} activeItem={activeItem} clearItem={() => setActiveItem(null)} />
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      {/* objective & quick buttons */}
      {step && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-2 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-3 pb-3 pt-10 md:px-6 md:pb-5">
          <div className="max-w-2xl">
            <p className="font-heading text-[10px] uppercase tracking-[0.3em] text-gold/80">Your task</p>
            <p className="line-clamp-3 text-sm leading-snug text-parchment md:text-lg">{step.objective}</p>
            {activeItem && (
              <p className="pointer-events-auto mt-1 text-sm text-gold-light">
                Using: <strong>{view.inventory.find((i) => i.id === activeItem)?.name}</strong> — tap where to use it.{' '}
                <button className="underline" onClick={() => setActiveItem(null)}>cancel</button>
              </p>
            )}
          </div>
          <div className="pointer-events-auto flex shrink-0 gap-2">
            <button onClick={() => setPanel('hint')} className="flex items-center gap-1.5 rounded-full border border-silver/40 bg-[#0d1838]/80 px-3 py-2 font-heading text-[11px] uppercase tracking-[0.15em] text-silver hover:border-silver">
              <Icon name="hint" size={16} /> Hint{step.hints.length ? ` ${step.hints.length}/${step.hintCount}` : ''}
            </button>
            <button onClick={() => setPanel('memories')} className="flex items-center gap-1.5 rounded-full border border-pink-300/40 bg-[#2a0a1e]/80 px-3 py-2 font-heading text-[11px] uppercase tracking-[0.15em] text-pink-100 hover:border-pink-200 sm:hidden">
              <Icon name="heart" size={16} /> {view.memories.length}
            </button>
          </div>
        </div>
      )}

      {/* success / failure flash */}
      <AnimatePresence>
        {burst && (
          <motion.div
            key={burst.n}
            className="pointer-events-none absolute inset-0 z-30"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9 }}
            style={{ background: burst.tone === 'success' ? 'radial-gradient(circle at center, rgba(255,225,150,0.35), transparent 60%)' : 'radial-gradient(circle at center, transparent 40%, rgba(160,20,40,0.45) 100%)' }}
          />
        )}
      </AnimatePresence>

      <Toasts toasts={toasts} />

      <AnimatePresence>
        {dialogueFor && STEP_DIALOGUE[dialogueFor] && (
          <Dialogue
            key={dialogueFor}
            lines={STEP_DIALOGUE[dialogueFor]}
            onDone={() => {
              localStorage.setItem(seenKey(view.code, dialogueFor), '1');
              setDialogueFor(null);
            }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {chapterCard && (
          <ChapterCard
            key={chapterCard}
            chapter={chapterCard}
            onDone={() => {
              localStorage.setItem(seenKey(view.code, `ch${chapterCard}`), '1');
              setChapterCard(null);
            }}
          />
        )}
      </AnimatePresence>

      <JournalPanel open={panel === 'journal'} onClose={() => setPanel(null)} view={view} />
      <SatchelPanel
        open={panel === 'satchel'}
        onClose={() => setPanel(null)}
        view={view}
        onUse={
          canUse
            ? (id) => {
                setActiveItem(id);
                setPanel(null);
              }
            : undefined
        }
      />
      <MemoriesPanel open={panel === 'memories'} onClose={() => setPanel(null)} view={view} />
      <HintPanel open={panel === 'hint'} onClose={() => setPanel(null)} view={view} />
      <MapPanel open={panel === 'map'} onClose={() => setPanel(null)} view={view} />
      <SettingsPanel
        open={panel === 'settings'}
        onClose={() => setPanel(null)}
        extra={
          <div className="space-y-3 border-t border-gold/20 pt-4">
            <p className="text-center italic text-parchment/60">Your partner sees that you are paused. The adventure is saved automatically.</p>
            <div className="flex flex-wrap justify-center gap-2">
              <MagicButton size="sm" onClick={() => setPanel(null)}>Resume</MagicButton>
              <MagicButton size="sm" variant="ghost" onClick={() => setPanel('map')}>Map</MagicButton>
              <MagicButton size="sm" variant="ghost" onClick={() => setPanel('memories')}>Memories</MagicButton>
              <MagicButton size="sm" variant="ghost" onClick={() => client.suspend()}>Return to menu</MagicButton>
            </div>
          </div>
        }
      />
    </div>
  );
}
