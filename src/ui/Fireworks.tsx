import { useEffect, useRef } from 'react';
import { audio } from '../audio/engine';
import { useSettings } from '../settings';

interface Spark { x: number; y: number; vx: number; vy: number; life: number; hue: number; heart?: boolean }
interface Rocket { x: number; y: number; vy: number; tx: number; ty: number; hue: number; heart: boolean }

/** Golden (and rose) fireworks; some burst into heart shapes. */
export function Fireworks({ active, className = '' }: { active: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { reducedMotion } = useSettings();
  useEffect(() => {
    if (!active) return;
    const c = ref.current!;
    const ctx = c.getContext('2d')!;
    const dpr = Math.min(2, devicePixelRatio || 1);
    let w = 0;
    let h = 0;
    const resize = () => {
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    addEventListener('resize', resize);
    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    let n = 0;
    const launch = () => {
      const heart = n++ % 3 === 2;
      const x = w * (0.15 + Math.random() * 0.7);
      rockets.push({ x, y: h + 10, vy: -(7 + Math.random() * 3), tx: x, ty: h * (0.15 + Math.random() * 0.3), hue: Math.random() < 0.65 ? 42 + Math.random() * 12 : 340 + Math.random() * 20, heart });
    };
    const burst = (r: Rocket) => {
      audio.sfx('firework');
      const count = reducedMotion ? 30 : 90;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        let vx: number;
        let vy: number;
        if (r.heart) {
          // parametric heart
          const hx = 16 * Math.pow(Math.sin(a), 3);
          const hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
          vx = hx * 0.22;
          vy = hy * 0.22;
        } else {
          const sp = 2 + Math.random() * 3.5;
          vx = Math.cos(a) * sp;
          vy = Math.sin(a) * sp;
        }
        sparks.push({ x: r.x, y: r.y, vx, vy, life: 1, hue: r.hue + Math.random() * 10, heart: r.heart });
      }
    };
    let raf = 0;
    let last = 0;
    const loop = (t: number) => {
      if (t - last > (reducedMotion ? 1600 : 700)) {
        launch();
        last = t;
      }
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy;
        r.vy *= 0.985;
        ctx.fillStyle = `hsla(${r.hue},100%,80%,0.9)`;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2, 0, Math.PI * 2);
        ctx.fill();
        if (r.y <= r.ty || r.vy > -1.2) {
          burst(r);
          rockets.splice(i, 1);
        }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= s.heart ? 0.96 : 0.975;
        s.vy = s.vy * (s.heart ? 0.96 : 0.975) + 0.035;
        s.life -= s.heart ? 0.009 : 0.012;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `hsla(${s.hue},100%,${60 + s.life * 25}%,${s.life})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 1.8 * s.life + 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', resize);
    };
  }, [active, reducedMotion]);
  return <canvas ref={ref} className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden />;
}
