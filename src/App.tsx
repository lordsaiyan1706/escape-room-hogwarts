import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { audio } from './audio/engine';
import { Game } from './game/Game';
import { client, useClient } from './net/client';
import { Finale } from './screens/Finale';
import { Intro } from './screens/Intro';
import { Lobby } from './screens/Lobby';
import { MainMenu } from './screens/Menu';
import { SettingsPanel } from './screens/SettingsPanel';
import { Setup } from './screens/Setup';
import { settings, useSettings } from './settings';
import { Icon } from './ui/kit';
import { SoloSwitcher } from './ui/SoloSwitcher';
import { WandCursor } from './ui/WandCursor';

type Screen = 'intro' | 'menu' | 'setup';

const params = new URLSearchParams(location.search);
const inviteCode = params.get('room')?.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);

export function App() {
  const snap = useClient();
  const s = useSettings();
  const [screen, setScreen] = useState<Screen>(() => (params.get('setup') !== null ? 'setup' : 'intro'));
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Unlock audio on the first interaction anywhere (browsers block autoplay).
  useEffect(() => {
    const unlock = () => audio.unlock();
    addEventListener('pointerdown', unlock, { once: true });
    addEventListener('keydown', unlock, { once: true });
    return () => {
      removeEventListener('pointerdown', unlock);
      removeEventListener('keydown', unlock);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('reduced-motion', s.reducedMotion);
  }, [s.reducedMotion]);

  // Returning player with a saved session: reconnect straight away after the intro.
  useEffect(() => {
    if (screen === 'menu' && client.hasSession() && !inviteCode) client.resume();
  }, [screen]);

  useEffect(() => {
    if (inviteCode && snap.view && location.search) history.replaceState(null, '', location.pathname);
  }, [snap.view]);

  const view = snap.view;
  let content: React.ReactNode;
  let key: string;
  if (screen === 'setup') {
    key = 'setup';
    content = <Setup onBack={() => setScreen('menu')} />;
  } else if (view) {
    key = view.phase;
    content =
      view.phase === 'lobby' ? <Lobby key={snap.active} view={view} onSettings={() => setSettingsOpen(true)} /> : view.phase === 'playing' ? <Game key={snap.active} view={view} /> : <Finale view={view} />;
  } else if (screen === 'intro') {
    key = 'intro';
    content = <Intro onDone={() => setScreen('menu')} />;
  } else {
    key = 'menu';
    content = <MainMenu onSettings={() => setSettingsOpen(true)} onSetup={() => setScreen('setup')} initialCode={inviteCode} />;
  }

  return (
    <MotionConfig reducedMotion={s.reducedMotion ? 'always' : 'user'}>
      <div className="relative h-full w-full">
        <AnimatePresence mode="wait">
          <motion.div key={key} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9 }}>
            {content}
          </motion.div>
        </AnimatePresence>
        {screen !== 'intro' || view ? (
          <button
            onClick={() => {
              audio.unlock();
              settings.set({ muted: !s.muted });
            }}
            className="fixed bottom-3 left-3 z-[60] hidden h-9 w-9 place-items-center rounded-full border border-gold/30 bg-black/50 text-gold-light/80 hover:text-gold-light md:grid"
            aria-label={s.muted ? 'Unmute' : 'Mute'}
            title={s.muted ? 'Unmute' : 'Mute'}
            style={view?.phase === 'playing' ? { display: 'none' } : undefined}
          >
            <Icon name={s.muted ? 'mute' : 'sound'} size={18} />
          </button>
        ) : null}
        {screen !== 'setup' && <SoloSwitcher />}
        <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
        <WandCursor />
      </div>
    </MotionConfig>
  );
}
