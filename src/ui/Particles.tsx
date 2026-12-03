import { useEffect, useRef } from 'react';
import { useSettings } from '../settings';

export type ParticleKind = 'dust' | 'embers' | 'sparkles' | 'gold' | 'hearts' | 'snow' | 'mist' | 'runes';

interface P {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  max: number;
  hue: number;
  rot: number;
}

const CONFIG: Record<ParticleKind, { count: number; spawn: (w: number, h: number) => Partial<P>; color: (p: P, a: number) => string; shape?: 'heart' | 'star' | 'dot' | 'blob' }> = {
  dust: {
    count: 50,
    spawn: (w, h) => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.12, vy: -0.05 - Math.random() * 0.1, r: 0.6 + Math.random() * 1.6, max: 600 + Math.random() * 600 }),
    color: (_p, a) => `rgba(255, 236, 190, ${a * 0.5})`,
  },
  embers: {
    count: 40,
    spawn: (w, h) => ({ x: Math.random() * w, y: h + 10, vx: (Math.random() - 0.5) * 0.4, vy: -0.4 - Math.random() * 0.8, r: 0.8 + Math.random() * 1.8, max: 300 + Math.random() * 300 }),
    color: (p, a) => `hsla(${28 + p.hue * 20}, 100%, ${60 + p.hue * 20}%, ${a})`,
  },
  sparkles: {
    count: 45,
    spawn: (w, h) => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.2, vy: -0.1 - Math.random() * 0.2, r: 0.8 + Math.random() * 2, max: 160 + Math.random() * 200 }),
    color: (p, a) => `hsla(${45 + p.hue * 180}, 90%, 82%, ${a})`,
    shape: 'star',
  },
  gold: {
    count: 140,
    spawn: (w, h) => ({ x: Math.random() * w, y: h * (0.2 + Math.random() * 0.9), vx: (Math.random() - 0.5) * 0.5, vy: -0.25 - Math.random() * 0.9, r: 0.8 + Math.random() * 2.6, max: 260 + Math.random() * 320 }),
    color: (p, a) => `hsla(${40 + p.hue * 12}, 95%, ${62 + p.hue * 25}%, ${a})`,
    shape: 'star',
  },
  hearts: {
    count: 26,
    spawn: (w, h) => ({ x: Math.random() * w, y: h + 20, vx: (Math.random() - 0.5) * 0.4, vy: -0.4 - Math.random() * 0.6, r: 5 + Math.random() * 9, max: 500 + Math.random() * 300 }),
    color: (p, a) => `hsla(${345 + p.hue * 25}, 80%, ${62 + p.hue * 12}%, ${a * 0.85})`,
    shape: 'heart',
  },
  snow: {
    count: 70,
    spawn: (w) => ({ x: Math.random() * w, y: -10, vx: (Math.random() - 0.5) * 0.3, vy: 0.3 + Math.random() * 0.6, r: 0.8 + Math.random() * 2.2, max: 900 }),
    color: (_p, a) => `rgba(235, 242, 255, ${a * 0.8})`,
  },
  mist: {
    count: 14,
    spawn: (w, h) => ({ x: Math.random() * w, y: h * (0.5 + Math.random() * 0.5), vx: 0.1 + Math.random() * 0.2, vy: -0.02, r: 80 + Math.random() * 120, max: 900 + Math.random() * 600 }),
    color: (_p, a) => `rgba(190, 205, 235, ${a * 0.06})`,
    shape: 'blob',
  },
  runes: {
    count: 24,
    spawn: (w, h) => ({ x: Math.random() * w, y: Math.random() * h, vx: 0, vy: -0.15 - Math.random() * 0.15, r: 1 + Math.random() * 2.5, max: 300 + Math.random() * 300 }),
    color: (_p, a) => `rgba(150, 210, 255, ${a * 0.8})`,
    shape: 'star',
  },
};

function heart(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.3);
  ctx.bezierCurveTo(x, y - s * 0.3, x - s, y - s * 0.3, x - s, y + s * 0.2);
  ctx.bezierCurveTo(x - s, y + s * 0.65, x, y + s, x, y + s * 1.2);
  ctx.bezierCurveTo(x, y + s, x + s, y + s * 0.65, x + s, y + s * 0.2);
  ctx.bezierCurveTo(x + s, y - s * 0.3, x, y - s * 0.3, x, y + s * 0.3);
  ctx.fill();
}

/** Lightweight canvas particle layer. Fills its positioned parent. */
export function Particles({ kind, density = 1, className = '' }: { kind: ParticleKind; density?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { reducedMotion } = useSettings();
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const cfg = CONFIG[kind];
    const count = Math.round(cfg.count * density * (reducedMotion ? 0.25 : 1) * (window.innerWidth < 700 ? 0.6 : 1));
    let w = 0;
    let h = 0;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const make = (initial: boolean): P => {
      const p = { x: 0, y: 0, vx: 0, vy: 0, r: 1, life: 0, max: 400, hue: Math.random(), rot: Math.random() * 6, ...cfg.spawn(w, h) } as P;
      if (initial) p.life = Math.random() * p.max;
      if (initial && (kind === 'embers' || kind === 'hearts' || kind === 'gold')) p.y = Math.random() * h;
      return p;
    };
    const ps: P[] = Array.from({ length: count }, () => make(true));
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(3, (now - last) / 16.7) * (reducedMotion ? 0.3 : 1);
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        p.life += dt;
        p.x += p.vx * dt + (kind === 'hearts' ? Math.sin((p.life + p.hue * 100) / 40) * 0.3 : 0);
        p.y += p.vy * dt;
        p.rot += 0.01 * dt;
        if (p.life > p.max || p.y < -40 || p.y > h + 40) {
          ps[i] = make(false);
          continue;
        }
        const t = p.life / p.max;
        const a = Math.sin(Math.PI * t) * (kind === 'sparkles' || kind === 'runes' ? 0.5 + 0.5 * Math.sin(p.life / 6) : 1);
        ctx.fillStyle = cfg.color(p, a);
        if (cfg.shape === 'heart') heart(ctx, p.x, p.y, p.r);
        else if (cfg.shape === 'blob') {
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
          g.addColorStop(0, cfg.color(p, a));
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
        } else if (cfg.shape === 'star') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
          if (p.r > 1.6) {
            ctx.globalAlpha = a * 0.5;
            ctx.fillRect(p.x - p.r * 3, p.y - 0.4, p.r * 6, 0.8);
            ctx.fillRect(p.x - 0.4, p.y - p.r * 3, 0.8, p.r * 6);
            ctx.globalAlpha = 1;
          }
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [kind, density, reducedMotion]);
  return <canvas ref={ref} className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden />;
}
