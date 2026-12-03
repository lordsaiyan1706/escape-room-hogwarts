// Original, fully synthesized orchestral-fantasy score and sound effects (Web Audio API).
// No recorded or third-party music is used: every note below is generated in the browser.
import { settings } from '../settings';

export type ThemeName = 'menu' | 'lobby' | 'corridor' | 'potions' | 'chess' | 'library' | 'chamber' | 'finale' | 'silence';
type Voice = 'celesta' | 'pluck' | 'harp' | 'bell';
type Ambient = 'wind' | 'fire' | 'bubbles' | 'drips';

interface Theme {
  bpm: number;
  beatsPerBar: number;
  chords: number[][];
  pad?: { kind: 'strings' | 'choir'; gain: number };
  pad2?: { kind: 'strings' | 'choir'; gain: number };
  bass?: number;
  arp?: { pattern: number[]; sub: number; octave: number; gain: number; voice: Voice };
  melody?: { notes: [number | null, number][]; voice: Voice; gain: number; fromLoop?: number };
  timpani?: number[]; // beats in bar
  bells?: number; // probability per bar
  ambient?: Ambient[];
}

const D = { Dm: [50, 53, 57, 62], Bb: [46, 50, 53, 58], Gm: [43, 50, 55, 58], A: [45, 49, 52, 57], F: [41, 48, 53, 57], C: [48, 52, 55, 60], A7: [45, 49, 55, 57] };

const THEMES: Record<Exclude<ThemeName, 'silence'>, Theme> = {
  menu: {
    bpm: 138,
    beatsPerBar: 6,
    chords: [D.Dm, D.Bb, D.Gm, D.A, D.Dm, D.F, D.C, D.A7],
    pad: { kind: 'strings', gain: 0.05 },
    bass: 0.07,
    arp: { pattern: [0, 1, 2, 4, 2, 1], sub: 1, octave: 12, gain: 0.05, voice: 'celesta' },
    melody: {
      voice: 'celesta',
      gain: 0.07,
      fromLoop: 1,
      notes: [
        [81, 3], [77, 2], [76, 1], [74, 4], [77, 2], [79, 3], [77, 2], [74, 1], [76, 6],
        [81, 3], [84, 2], [82, 1], [81, 4], [77, 2], [79, 3], [76, 2], [72, 1], [73, 6],
      ],
    },
    bells: 0.25,
    ambient: ['wind'],
  },
  lobby: {
    bpm: 84,
    beatsPerBar: 4,
    chords: [[55, 59, 62, 67], [52, 55, 59, 64], [48, 52, 55, 60], [50, 54, 57, 62]],
    pad: { kind: 'strings', gain: 0.045 },
    bass: 0.06,
    arp: { pattern: [0, 2, 1, 3, 2, 4, 3, 2], sub: 2, octave: 12, gain: 0.04, voice: 'celesta' },
    bells: 0.2,
    ambient: ['fire'],
  },
  corridor: {
    bpm: 60,
    beatsPerBar: 4,
    chords: [[45, 52, 57, 60], [41, 48, 53, 57], [38, 50, 53, 57], [40, 52, 56, 59]],
    pad: { kind: 'strings', gain: 0.045 },
    bass: 0.06,
    arp: { pattern: [-1, -1, 2, -1, 3, -1, -1, 4], sub: 2, octave: 12, gain: 0.05, voice: 'celesta' },
    bells: 0.45,
    ambient: ['wind', 'fire'],
  },
  potions: {
    bpm: 92,
    beatsPerBar: 4,
    chords: [[48, 51, 55, 60], [44, 51, 56, 60], [41, 53, 56, 60], [43, 50, 55, 59]],
    pad: { kind: 'strings', gain: 0.035 },
    bass: 0.08,
    arp: { pattern: [0, -1, 2, -1, 1, 3, -1, 2], sub: 2, octave: 0, gain: 0.07, voice: 'pluck' },
    bells: 0.15,
    ambient: ['bubbles', 'fire'],
  },
  chess: {
    bpm: 80,
    beatsPerBar: 4,
    chords: [D.Dm, D.Bb, D.C, [45, 52, 57, 61]],
    pad: { kind: 'strings', gain: 0.05 },
    pad2: { kind: 'choir', gain: 0.02 },
    bass: 0.07,
    arp: { pattern: [0, 1, 2, 3, 4, 3, 2, 1], sub: 2, octave: 0, gain: 0.04, voice: 'harp' },
    timpani: [0, 2.5],
    ambient: ['wind'],
  },
  library: {
    bpm: 66,
    beatsPerBar: 4,
    chords: [[41, 53, 57, 60, 64], [40, 52, 55, 59, 62], [38, 53, 57, 60], [36, 52, 55, 59]],
    pad: { kind: 'choir', gain: 0.03 },
    pad2: { kind: 'strings', gain: 0.03 },
    bass: 0.05,
    arp: { pattern: [0, 2, 4, 3, 1, 3, 2, 4], sub: 2, octave: 12, gain: 0.04, voice: 'celesta' },
    bells: 0.3,
    ambient: ['fire'],
  },
  chamber: {
    bpm: 56,
    beatsPerBar: 4,
    chords: [[47, 54, 59, 62], [43, 55, 59, 62], [40, 52, 55, 59], [42, 54, 58, 61]],
    pad: { kind: 'choir', gain: 0.045 },
    pad2: { kind: 'strings', gain: 0.03 },
    bass: 0.08,
    arp: { pattern: [-1, 4, -1, -1, -1, 3, -1, -1], sub: 2, octave: 12, gain: 0.05, voice: 'bell' },
    bells: 0.35,
    ambient: ['drips', 'wind'],
  },
  finale: {
    bpm: 66,
    beatsPerBar: 4,
    chords: [[50, 54, 57, 62], [49, 57, 61, 64], [47, 54, 59, 62], [43, 55, 59, 62], [45, 54, 57, 62], [43, 55, 59, 62], [45, 52, 57, 61], [50, 54, 57, 62]],
    pad: { kind: 'strings', gain: 0.06 },
    pad2: { kind: 'choir', gain: 0.035 },
    bass: 0.07,
    arp: { pattern: [0, 2, 3, 4, 3, 2, 1, 2], sub: 2, octave: 12, gain: 0.03, voice: 'harp' },
    melody: {
      voice: 'celesta',
      gain: 0.08,
      notes: [
        [78, 2], [76, 1], [74, 1], [76, 3], [73, 1], [74, 2], [78, 2], [79, 4],
        [81, 2], [78, 1], [76, 1], [74, 2], [71, 2], [73, 2], [76, 2], [74, 4],
      ],
    },
    bells: 0.3,
  },
};

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

class AudioEngine {
  ctx: AudioContext | null = null;
  private master!: GainNode;
  private musicBus!: GainNode;
  private sfxBus!: GainNode;
  private reverb!: ConvolverNode;
  private reverbSend!: GainNode;
  private noise!: AudioBuffer;
  private current: { name: ThemeName; out: GainNode; nextBeat: number; beat: number; loop: number; melodyIdx: number; melodyNext: number; ambientNodes: AudioNode[]; nextAmbient: Record<string, number> } | null = null;
  private wanted: ThemeName = 'silence';
  private timer: number | null = null;

  /** Must be called from a user gesture (click/tap/key). */
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.build();
      this.applySettings();
      settings.subscribe(() => this.applySettings());
      if (this.timer === null) this.timer = window.setInterval(() => this.tick(), 60);
      if (this.wanted !== 'silence') this.play(this.wanted, true);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  get unlocked() {
    return !!this.ctx && this.ctx.state === 'running';
  }

  private build() {
    const ctx = this.ctx!;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -14;
    limiter.knee.value = 12;
    limiter.ratio.value = 6;
    limiter.attack.value = 0.005;
    limiter.release.value = 0.3;
    limiter.connect(ctx.destination);
    this.master = ctx.createGain();
    this.master.connect(limiter);
    this.musicBus = ctx.createGain();
    this.sfxBus = ctx.createGain();
    this.musicBus.connect(this.master);
    this.sfxBus.connect(this.master);
    // Castle-hall reverb from a generated impulse response.
    this.reverb = ctx.createConvolver();
    const len = Math.floor(ctx.sampleRate * 3.6);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
    }
    this.reverb.buffer = ir;
    this.reverbSend = ctx.createGain();
    this.reverbSend.gain.value = 0.55;
    this.reverbSend.connect(this.reverb);
    this.reverb.connect(this.master);
    this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const nd = this.noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  }

  private applySettings() {
    if (!this.ctx) return;
    const s = settings.get();
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(s.muted ? 0 : 1, t, 0.15);
    this.musicBus.gain.setTargetAtTime(s.musicVolume * 0.9, t, 0.2);
    this.sfxBus.gain.setTargetAtTime(s.sfxVolume, t, 0.1);
  }

  // ---------- music ----------
  play(name: ThemeName, force = false) {
    if (name === this.wanted && !force && this.current?.name === name) return;
    this.wanted = name;
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    if (this.current) {
      const old = this.current;
      old.out.gain.cancelScheduledValues(t);
      old.out.gain.setValueAtTime(old.out.gain.value, t);
      old.out.gain.linearRampToValueAtTime(0, t + 2.8);
      setTimeout(() => {
        old.out.disconnect();
        old.ambientNodes.forEach((n) => {
          try {
            (n as any).stop?.();
          } catch {}
          n.disconnect();
        });
      }, 3200);
      this.current = null;
    }
    if (name === 'silence') return;
    const out = ctx.createGain();
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(1, t + 3);
    out.connect(this.musicBus);
    const send = ctx.createGain();
    send.gain.value = 0.9;
    out.connect(send);
    send.connect(this.reverbSend);
    this.current = { name, out, nextBeat: t + 0.15, beat: 0, loop: 0, melodyIdx: 0, melodyNext: 0, ambientNodes: [], nextAmbient: {} };
    this.startAmbient(THEMES[name].ambient ?? [], out);
  }

  private tick() {
    const ctx = this.ctx;
    const cur = this.current;
    if (!ctx || !cur || ctx.state !== 'running') return;
    const th = THEMES[cur.name as Exclude<ThemeName, 'silence'>];
    const spb = 60 / th.bpm;
    const horizon = ctx.currentTime + 0.3;
    while (cur.nextBeat < horizon) {
      const t = cur.nextBeat;
      const barLen = th.beatsPerBar;
      const bar = Math.floor(cur.beat / barLen) % th.chords.length;
      const inBar = cur.beat % barLen;
      const chord = th.chords[bar];
      if (inBar === 0) {
        const dur = spb * barLen;
        if (th.pad) for (const n of chord) this.pad(th.pad.kind, mtof(n + (th.pad.kind === 'choir' ? 12 : 0)), t, dur, th.pad.gain / chord.length * 3, cur.out);
        if (th.pad2) for (const n of chord.slice(1)) this.pad(th.pad2.kind, mtof(n + 12), t, dur, th.pad2.gain / chord.length * 3, cur.out);
        if (th.bass) this.bass(mtof(chord[0] - 12), t, dur * 0.95, th.bass, cur.out);
        if (th.bells && Math.random() < th.bells) {
          const n = chord[1 + Math.floor(Math.random() * (chord.length - 1))] + 24;
          this.voice('bell', mtof(n), t + spb * (1 + Math.floor(Math.random() * (barLen - 1))), 0.025, cur.out);
        }
        if (bar === 0 && inBar === 0 && cur.beat > 0) cur.loop++;
      }
      if (th.timpani && th.timpani.includes(inBar)) this.timpani(mtof(chord[0] - 12), t, 0.09, cur.out);
      if (th.timpani) for (const tb of th.timpani) if (tb % 1 && Math.floor(tb) === inBar) this.timpani(mtof(chord[0] - 12), t + spb * (tb % 1), 0.06, cur.out);
      if (th.arp) {
        const sub = th.arp.sub;
        for (let k = 0; k < sub; k++) {
          const idx = th.arp.pattern[(inBar * sub + k) % th.arp.pattern.length];
          if (idx < 0) continue;
          const tones = [...chord.slice(1), ...chord.slice(1).map((n) => n + 12), ...chord.slice(1).map((n) => n + 24)];
          const n = tones[idx % tones.length] + th.arp.octave;
          this.voice(th.arp.voice, mtof(n), t + (k * spb) / sub, th.arp.gain * (0.85 + Math.random() * 0.3), cur.out);
        }
      }
      if (th.melody && cur.loop >= (th.melody.fromLoop ?? 0)) {
        // melody uses its own beat counter in beats
        if (cur.melodyNext <= cur.beat) {
          const [note, beats] = th.melody.notes[cur.melodyIdx % th.melody.notes.length];
          if (note) this.voice(th.melody.voice, mtof(note), t, th.melody.gain, cur.out, Math.min(3, beats * spb + 0.6));
          cur.melodyIdx++;
          cur.melodyNext = cur.beat + beats;
        }
      } else cur.melodyNext = cur.beat + 1;
      cur.beat++;
      cur.nextBeat += spb;
    }
    // ambient one-shots
    for (const a of THEMES[cur.name as Exclude<ThemeName, 'silence'>].ambient ?? []) {
      if (a === 'wind') continue;
      const next = cur.nextAmbient[a] ?? 0;
      if (ctx.currentTime + 0.2 < next) continue;
      const t = Math.max(ctx.currentTime + 0.05, next);
      if (a === 'bubbles') {
        this.blip(t, 260 + Math.random() * 300, 0.025, cur.out);
        cur.nextAmbient[a] = t + 0.18 + Math.random() * 0.7;
      }
      if (a === 'drips') {
        this.drip(t, cur.out);
        cur.nextAmbient[a] = t + 1.6 + Math.random() * 3.5;
      }
      if (a === 'fire') {
        this.crackle(t, cur.out);
        cur.nextAmbient[a] = t + 0.05 + Math.random() * 0.35;
      }
    }
  }

  private env(g: GainNode, t: number, a: number, peak: number, d: number) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }

  private pad(kind: 'strings' | 'choir', f: number, t: number, dur: number, gain: number, out: AudioNode) {
    const ctx = this.ctx!;
    const g = ctx.createGain();
    const filt = ctx.createBiquadFilter();
    const attack = kind === 'choir' ? 1.4 : 0.9;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + attack);
    g.gain.setValueAtTime(gain, t + Math.max(attack, dur - 0.2));
    g.gain.linearRampToValueAtTime(0.0001, t + dur + 1.4);
    const oscs: OscillatorNode[] = [];
    if (kind === 'strings') {
      filt.type = 'lowpass';
      filt.frequency.setValueAtTime(700, t);
      filt.frequency.linearRampToValueAtTime(1500, t + attack + 0.5);
      filt.Q.value = 0.6;
      for (const det of [-7, 6]) {
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = f;
        o.detune.value = det;
        oscs.push(o);
      }
      filt.connect(g);
    } else {
      // "aah" vowel: two parallel formant band-passes
      filt.type = 'bandpass';
      filt.frequency.value = 760;
      filt.Q.value = 4;
      const f2 = ctx.createBiquadFilter();
      f2.type = 'bandpass';
      f2.frequency.value = 1180;
      f2.Q.value = 5;
      const merge = ctx.createGain();
      filt.connect(merge);
      f2.connect(merge);
      merge.gain.value = 2.2;
      merge.connect(g);
      for (const det of [-9, 0, 8]) {
        const o = ctx.createOscillator();
        o.type = 'sawtooth';
        o.frequency.value = f;
        o.detune.value = det;
        o.connect(f2);
        oscs.push(o);
      }
    }
    const vib = ctx.createOscillator();
    const vibG = ctx.createGain();
    vib.frequency.value = 4.6 + Math.random();
    vibG.gain.value = f * 0.004;
    vib.connect(vibG);
    for (const o of oscs) {
      vibG.connect(o.frequency);
      o.connect(filt);
      o.start(t);
      o.stop(t + dur + 1.6);
    }
    vib.start(t);
    vib.stop(t + dur + 1.6);
    g.connect(out);
  }

  private bass(f: number, t: number, dur: number, gain: number, out: AudioNode) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.value = f;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.4);
    g.gain.linearRampToValueAtTime(gain * 0.6, t + dur * 0.7);
    g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.6);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + dur + 0.7);
  }

  private voice(v: Voice, f: number, t: number, gain: number, out: AudioNode, len = 1.8) {
    const ctx = this.ctx!;
    if (v === 'celesta') {
      for (const [mult, amp, dec] of [[1, 1, len], [2, 0.18, len * 0.5], [4.02, 0.06, 0.3]] as const) {
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = f * mult;
        const g = ctx.createGain();
        this.env(g, t, 0.004, gain * amp, dec);
        o.connect(g).connect(out);
        o.start(t);
        o.stop(t + dec + 0.1);
      }
    } else if (v === 'bell') {
      const car = ctx.createOscillator();
      const mod = ctx.createOscillator();
      const mg = ctx.createGain();
      car.frequency.value = f;
      mod.frequency.value = f * 3.5;
      mg.gain.setValueAtTime(f * 2.2, t);
      mg.gain.exponentialRampToValueAtTime(1, t + 2.2);
      mod.connect(mg).connect(car.frequency);
      const g = ctx.createGain();
      this.env(g, t, 0.004, gain, 3.2);
      car.connect(g).connect(out);
      car.start(t);
      mod.start(t);
      car.stop(t + 3.4);
      mod.stop(t + 3.4);
    } else {
      // pluck / harp
      const o = ctx.createOscillator();
      o.type = v === 'pluck' ? 'triangle' : 'sine';
      o.frequency.value = f;
      const o2 = ctx.createOscillator();
      o2.type = 'triangle';
      o2.frequency.value = f * 2;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(v === 'pluck' ? 2400 : 3200, t);
      lp.frequency.exponentialRampToValueAtTime(400, t + (v === 'pluck' ? 0.3 : 1));
      const g = ctx.createGain();
      const d = v === 'pluck' ? 0.45 : 1.6;
      this.env(g, t, 0.003, gain, d);
      const g2 = ctx.createGain();
      g2.gain.value = 0.25;
      o.connect(lp);
      o2.connect(g2).connect(lp);
      lp.connect(g).connect(out);
      o.start(t);
      o2.start(t);
      o.stop(t + d + 0.1);
      o2.stop(t + d + 0.1);
    }
  }

  private timpani(f: number, t: number, gain: number, out: AudioNode) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(f * 1.6, t);
    o.frequency.exponentialRampToValueAtTime(f, t + 0.08);
    const g = ctx.createGain();
    this.env(g, t, 0.005, gain, 1.3);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 1.4);
    this.noiseBurst(t, 0.12, 300, gain * 0.5, out, 'lowpass');
  }

  private noiseBurst(t: number, dur: number, freq: number, gain: number, out: AudioNode, type: BiquadFilterType = 'bandpass', q = 1) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    this.env(g, t, 0.005, gain, dur);
    src.connect(f).connect(g).connect(out);
    src.start(t, Math.random() * 1.5);
    src.stop(t + dur + 0.1);
    return { f, g };
  }

  private startAmbient(list: Ambient[], out: AudioNode) {
    const ctx = this.ctx!;
    if (list.includes('wind')) {
      const src = ctx.createBufferSource();
      src.buffer = this.noise;
      src.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 420;
      bp.Q.value = 0.8;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.07;
      const lg = ctx.createGain();
      lg.gain.value = 260;
      lfo.connect(lg).connect(bp.frequency);
      const g = ctx.createGain();
      g.gain.value = 0.028;
      const lfo2 = ctx.createOscillator();
      lfo2.frequency.value = 0.11;
      const lg2 = ctx.createGain();
      lg2.gain.value = 0.014;
      lfo2.connect(lg2).connect(g.gain);
      src.connect(bp).connect(g).connect(out);
      src.start();
      lfo.start();
      lfo2.start();
      this.current?.ambientNodes.push(src, lfo, lfo2, g);
    }
  }

  private blip(t: number, f: number, gain: number, out: AudioNode) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 2.4, t + 0.07);
    const g = ctx.createGain();
    this.env(g, t, 0.004, gain, 0.08);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.12);
  }

  private drip(t: number, out: AudioNode) {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(1500, t);
    o.frequency.exponentialRampToValueAtTime(700, t + 0.06);
    const g = ctx.createGain();
    this.env(g, t, 0.002, 0.03, 0.12);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.2);
  }

  private crackle(t: number, out: AudioNode) {
    this.noiseBurst(t, 0.015 + Math.random() * 0.03, 1800 + Math.random() * 2500, 0.012 + Math.random() * 0.02, out, 'highpass');
  }

  // ---------- sound effects ----------
  sfx(name: string) {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime + 0.01;
    const out = this.sfxBus;
    const wet = ctx.createGain();
    wet.gain.value = 0.6;
    wet.connect(this.reverbSend);
    const both = ctx.createGain();
    both.connect(out);
    both.connect(wet);
    const arp = (notes: number[], step: number, gain: number, voice: Voice = 'celesta') =>
      notes.forEach((n, i) => this.voice(voice, mtof(n), t + i * step, gain, both, 1.4));
    switch (name) {
      case 'click':
        this.voice('celesta', mtof(88), t, 0.03, both, 0.3);
        break;
      case 'hover':
        this.voice('celesta', mtof(93), t, 0.012, both, 0.2);
        break;
      case 'tap':
        this.noiseBurst(t, 0.06, 900, 0.05, both);
        break;
      case 'sparkle':
        arp([84, 88, 91, 96], 0.05, 0.035);
        break;
      case 'success':
        arp([72, 76, 79, 84, 88], 0.09, 0.06);
        this.voice('bell', mtof(96), t + 0.45, 0.03, both);
        break;
      case 'chapter':
        arp([62, 66, 69, 74, 78, 81, 86], 0.12, 0.06, 'harp');
        this.pad('strings', mtof(62), t, 2.5, 0.05, both);
        this.pad('strings', mtof(69), t, 2.5, 0.04, both);
        break;
      case 'fail':
        this.voice('pluck', mtof(50), t, 0.07, both);
        this.voice('pluck', mtof(49), t + 0.12, 0.06, both);
        break;
      case 'poof':
        this.noiseBurst(t, 0.7, 500, 0.12, both, 'lowpass');
        break;
      case 'cast':
      case 'whoosh': {
        const { f } = this.noiseBurst(t, 0.6, 600, 0.09, both, 'bandpass', 2);
        f.frequency.setValueAtTime(400, t);
        f.frequency.exponentialRampToValueAtTime(4000, t + 0.5);
        if (name === 'cast') arp([79, 86, 91, 98], 0.06, 0.03);
        break;
      }
      case 'charge': {
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.setValueAtTime(220, t);
        o.frequency.exponentialRampToValueAtTime(880, t + 1.6);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.04, t + 0.4);
        g.gain.linearRampToValueAtTime(0.0001, t + 1.8);
        o.connect(g).connect(both);
        o.start(t);
        o.stop(t + 1.9);
        break;
      }
      case 'rune':
        arp([76, 83, 88], 0.08, 0.04, 'bell');
        break;
      case 'door': {
        this.noiseBurst(t, 2.2, 120, 0.16, both, 'lowpass');
        const { f } = this.noiseBurst(t + 0.2, 1.4, 700, 0.05, both, 'bandpass', 12);
        f.frequency.setValueAtTime(500, t + 0.2);
        f.frequency.linearRampToValueAtTime(900, t + 1.5);
        this.timpani(mtof(31), t + 1.9, 0.12, both);
        break;
      }
      case 'unlock':
        this.noiseBurst(t, 0.05, 2500, 0.07, both, 'highpass');
        this.noiseBurst(t + 0.12, 0.08, 1500, 0.08, both);
        arp([79, 83, 86], 0.07, 0.035);
        break;
      case 'bubble':
        for (let i = 0; i < 5; i++) this.blip(t + i * 0.07 + Math.random() * 0.03, 250 + Math.random() * 350, 0.05, both);
        break;
      case 'stir':
        this.noiseBurst(t, 0.45, 350, 0.06, both, 'bandpass', 3);
        break;
      case 'thud':
        this.timpani(mtof(36), t, 0.1, both);
        break;
      case 'smash':
        this.noiseBurst(t, 0.5, 2200, 0.1, both, 'bandpass', 0.8);
        this.timpani(mtof(33), t, 0.12, both);
        break;
      case 'step':
        this.noiseBurst(t, 0.07, 380, 0.08, both, 'lowpass');
        this.noiseBurst(t + 0.32, 0.07, 360, 0.06, both, 'lowpass');
        break;
      case 'footsteps':
        for (let i = 0; i < 6; i++) this.noiseBurst(t + i * 0.42, 0.08, 330 + (i % 2) * 40, 0.07 - i * 0.008, both, 'lowpass');
        break;
      case 'stairs':
        this.noiseBurst(t, 1.1, 160, 0.14, both, 'lowpass');
        this.noiseBurst(t, 0.9, 900, 0.03, both, 'bandpass', 6);
        break;
      case 'book':
      case 'page':
        this.noiseBurst(t, 0.18, 3200, 0.04, both, 'highpass');
        this.noiseBurst(t + 0.05, 0.1, 1200, 0.03, both);
        break;
      case 'dial':
        this.noiseBurst(t, 0.04, 2000, 0.05, both, 'bandpass', 8);
        this.voice('pluck', mtof(64), t, 0.02, both);
        break;
      case 'owl': {
        const hoot = (st: number, f0: number, d: number) => {
          const o = ctx.createOscillator();
          o.frequency.setValueAtTime(f0, st);
          o.frequency.linearRampToValueAtTime(f0 * 0.92, st + d);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, st);
          g.gain.linearRampToValueAtTime(0.05, st + 0.05);
          g.gain.linearRampToValueAtTime(0.0001, st + d);
          const lp = ctx.createBiquadFilter();
          lp.frequency.value = 900;
          o.connect(lp).connect(g).connect(both);
          o.start(st);
          o.stop(st + d + 0.05);
        };
        hoot(t, 420, 0.32);
        hoot(t + 0.5, 400, 0.2);
        hoot(t + 0.75, 410, 0.5);
        break;
      }
      case 'wingflap':
        for (let i = 0; i < 4; i++) this.noiseBurst(t + i * 0.22, 0.14, 700, 0.04, both, 'lowpass');
        break;
      case 'seal':
        this.noiseBurst(t, 0.12, 1400, 0.09, both, 'bandpass', 1.5);
        arp([74, 81], 0.1, 0.03);
        break;
      case 'chime':
        arp([88, 84, 91], 0.12, 0.035, 'bell');
        break;
      case 'memory':
        arp([69, 73, 76, 81, 85, 88], 0.11, 0.05, 'harp');
        break;
      case 'item':
        arp([76, 81, 85], 0.08, 0.045);
        break;
      case 'firework': {
        const tt = t + Math.random() * 0.1;
        this.noiseBurst(tt, 0.9, 900, 0.05, both, 'lowpass');
        for (let i = 0; i < 6; i++) this.noiseBurst(tt + 0.15 + Math.random() * 0.6, 0.02, 5000, 0.02, both, 'highpass');
        break;
      }
      case 'heartbeat':
        this.timpani(mtof(28), t, 0.12, both);
        this.timpani(mtof(28), t + 0.22, 0.08, both);
        break;
      default:
        break;
    }
    setTimeout(() => both.disconnect(), 6000);
  }
}

export const audio = new AudioEngine();
