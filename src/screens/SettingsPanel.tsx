import { audio } from '../audio/engine';
import { settings, useSettings } from '../settings';
import { Modal } from '../ui/kit';
import { DevPanel } from './DevPanel';

function Slider({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <div className="mb-1 flex justify-between font-heading text-xs uppercase tracking-[0.2em] text-gold/90">
        <span>{label}</span>
        <span>{Math.round(value * 100)}%</span>
      </div>
      <input type="range" min={0} max={1} step={0.05} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[#c9a24a]" />
    </label>
  );
}

function Toggle({ label, desc, checked, onChange }: { label: string; desc?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!checked)} className="flex w-full items-center justify-between gap-4 rounded-lg border border-gold/25 bg-white/[0.03] px-4 py-3 text-left hover:border-gold/50" role="switch" aria-checked={checked}>
      <span>
        <span className="block font-heading text-sm uppercase tracking-[0.16em] text-gold-light">{label}</span>
        {desc && <span className="block text-base italic text-parchment/60">{desc}</span>}
      </span>
      <span className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? 'bg-gold' : 'bg-white/15'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-parchment shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
      </span>
    </button>
  );
}

export function SettingsPanel({ open, onClose, extra }: { open: boolean; onClose: () => void; extra?: React.ReactNode }) {
  const s = useSettings();
  return (
    <Modal open={open} onClose={onClose} title="Settings">
      <div className="space-y-5">
        <Toggle label={s.muted ? 'Sound is off' : 'Sound is on'} checked={!s.muted} onChange={(v) => { audio.unlock(); settings.set({ muted: !v }); }} />
        <Slider label="Music" value={s.musicVolume} onChange={(v) => settings.set({ musicVolume: v })} />
        <Slider label="Sound effects" value={s.sfxVolume} onChange={(v) => { settings.set({ sfxVolume: v }); audio.sfx('sparkle'); }} />
        <Toggle label="Reduced motion" desc="Calmer animations, fewer particles." checked={s.reducedMotion} onChange={(v) => settings.set({ reducedMotion: v })} />
        <Toggle label="Wand cursor" desc="Replace the mouse pointer with a wand (desktop)." checked={s.wandCursor} onChange={(v) => settings.set({ wandCursor: v })} />
        {extra}
        <DevPanel />
      </div>
    </Modal>
  );
}
