import { useSyncExternalStore } from 'react';

export interface Settings {
  musicVolume: number; // 0..1
  sfxVolume: number;
  muted: boolean;
  reducedMotion: boolean;
  wandCursor: boolean;
}

const KEY = 'ec.settings';
const prefersReduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const defaults: Settings = { musicVolume: 0.55, sfxVolume: 0.7, muted: false, reducedMotion: prefersReduced, wandCursor: true };

let state: Settings = (() => {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return defaults;
  }
})();
const listeners = new Set<() => void>();

export const settings = {
  get: () => state,
  set(patch: Partial<Settings>) {
    state = { ...state, ...patch };
    localStorage.setItem(KEY, JSON.stringify(state));
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

export function useSettings() {
  return useSyncExternalStore(settings.subscribe, settings.get);
}
