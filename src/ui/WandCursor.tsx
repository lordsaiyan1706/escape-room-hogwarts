import { useEffect, useRef } from 'react';
import { useSettings } from '../settings';

/** A wand that follows the mouse and leaves a trail of sparks (fine pointers only). */
export function WandCursor() {
  const { wandCursor, reducedMotion } = useSettings();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wandRef = useRef<HTMLDivElement>(null);
  const fine = typeof matchMedia !== 'undefined' && matchMedia('(pointer: fine)').matches;
  const enabled = wandCursor && fine;

  useEffect(() => {
    document.body.classList.toggle('wand-cursor', enabled);
    if (!enabled) return;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const resize = () => {
      canvas.width = innerWidth * dpr;
      canvas.height = innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    addEventListener('resize', resize);
    const sparks: { x: number; y: number; vx: number; vy: number; life: number; hue: number }[] = [];
    let mx = -100;
    let my = -100;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX;
      my = e.clientY;
      if (wandRef.current) wandRef.current.style.transform = `translate(${mx}px, ${my}px)`;
      if (!reducedMotion && Math.random() < 0.7)
        sparks.push({ x: mx, y: my, vx: (Math.random() - 0.5) * 0.8, vy: Math.random() * 0.8, life: 1, hue: Math.random() });
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || reducedMotion) return;
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        sparks.push({ x: e.clientX, y: e.clientY, vx: Math.cos(a) * 2.2, vy: Math.sin(a) * 2.2, life: 1, hue: Math.random() });
      }
    };
    addEventListener('pointermove', move);
    addEventListener('pointerdown', down);
    let raf = 0;
    const loop = () => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.02;
        s.life -= 0.025;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `hsla(${40 + s.hue * 30}, 100%, ${70 + s.hue * 20}%, ${s.life})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 1.6 * s.life + 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', resize);
      removeEventListener('pointermove', move);
      removeEventListener('pointerdown', down);
      document.body.classList.remove('wand-cursor');
    };
  }, [enabled, reducedMotion]);

  if (!enabled) return null;
  return (
    <>
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-[100] h-full w-full" aria-hidden />
      <div ref={wandRef} className="pointer-events-none fixed left-0 top-0 z-[101]" style={{ transform: 'translate(-100px,-100px)' }} aria-hidden>
        <svg width="46" height="46" viewBox="0 0 46 46" style={{ transform: 'translate(-3px,-3px)' }}>
          <defs>
            <linearGradient id="wandg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#7a5230" />
              <stop offset="0.6" stopColor="#4a2f18" />
              <stop offset="1" stopColor="#2a190c" />
            </linearGradient>
            <radialGradient id="tipg">
              <stop offset="0" stopColor="#fffbe6" />
              <stop offset="1" stopColor="rgba(255,220,140,0)" />
            </radialGradient>
          </defs>
          <circle cx="4" cy="4" r="6" fill="url(#tipg)" />
          <path d="M3 3 L40 38 L37 41 Z" fill="url(#wandg)" stroke="#1a0f06" strokeWidth="0.6" />
          <path d="M30 29 l6 -1 l2 2 l-1 6 l-2 2 l-6 -6 z" fill="#3a2412" stroke="#c9a24a" strokeWidth="0.6" />
        </svg>
      </div>
    </>
  );
}
