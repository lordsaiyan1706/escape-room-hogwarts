import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { audio } from '../../audio/engine';
import { MagicButton } from '../../ui/kit';
import { Card, partnerName, type PuzzleProps } from './widgets';

interface BottleProps {
  shape: string;
  contents: string;
  color: string;
  glow?: string;
  label?: string | null;
  numeral?: string;
  size?: number;
}

const SHAPES: Record<string, { body: string; neck: string; fill: string; top: number }> = {
  round: { body: 'M30 58 C10 58 6 78 6 90 C6 108 18 118 30 118 C42 118 54 108 54 90 C54 78 50 58 30 58 Z', neck: 'M24 40 H36 V60 H24 Z', fill: 'M7 92 C8 108 18 117 30 117 C42 117 52 108 53 92 Z', top: 40 },
  slender: { body: 'M22 30 H38 V116 Q30 120 22 116 Z', neck: 'M24 22 H36 V32 H24 Z', fill: 'M23 70 H37 V115 Q30 119 23 115 Z', top: 22 },
  square: { body: 'M8 56 H52 V118 H8 Z', neck: 'M18 44 H42 V58 H18 Z', fill: 'M9 86 H51 V117 H9 Z', top: 44 },
  wide: { body: 'M2 74 Q2 66 10 66 H50 Q58 66 58 74 V114 Q58 118 54 118 H6 Q2 118 2 114 Z', neck: 'M12 56 H48 V68 H12 Z', fill: 'M3 92 H57 V114 Q57 117 54 117 H6 Q3 117 3 114 Z', top: 56 },
  teardrop: { body: 'M30 34 C40 60 54 76 54 94 C54 108 44 118 30 118 C16 118 6 108 6 94 C6 76 20 60 30 34 Z', neck: 'M25 22 H35 V38 H25 Z', fill: 'M7 96 C7 108 17 117 30 117 C43 117 53 108 53 96 Z', top: 22 },
  tall: { body: 'M18 40 H42 V118 H18 Z', neck: 'M24 14 H36 V42 H24 Z', fill: 'M19 64 H41 V117 H19 Z', top: 14 },
};

export function Bottle({ shape, contents, color, glow, label, numeral, size = 70 }: BottleProps) {
  const s = SHAPES[shape];
  const id = `${shape}${color.replace('#', '')}`;
  return (
    <svg viewBox="0 -6 60 130" width={size} height={size * 2.1} className="overflow-visible" role="img" aria-label={`${shape} bottle containing ${contents}`}>
      <defs>
        <linearGradient id={`glass${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="rgba(255,255,255,0.28)" />
          <stop offset="0.3" stopColor="rgba(255,255,255,0.06)" />
          <stop offset="1" stopColor="rgba(255,255,255,0.18)" />
        </linearGradient>
        <clipPath id={`clip${id}`}>
          <path d={s.body} />
        </clipPath>
      </defs>
      {glow && <ellipse cx="30" cy="96" rx="34" ry="28" fill={glow} opacity="0.35" className="anim-pulse" />}
      <path d={s.neck} fill="rgba(200,220,240,0.25)" stroke="rgba(230,240,255,0.5)" strokeWidth="1" />
      {/* stopper */}
      {shape === 'round' ? (
        <path d={`M30 ${s.top - 14} L33 ${s.top - 6} L41 ${s.top - 6} L35 ${s.top - 1} L37 ${s.top + 6} L30 ${s.top + 2} L23 ${s.top + 6} L25 ${s.top - 1} L19 ${s.top - 6} L27 ${s.top - 6} Z`} fill="#c9a24a" />
      ) : shape === 'tall' ? (
        <path d={`M22 ${s.top - 6} H38 V${s.top + 4} H22 Z`} fill="#141414" />
      ) : (
        <rect x={shape === 'wide' ? 14 : 22} y={s.top - 7} width={shape === 'wide' ? 32 : 16} height="9" rx="2" fill="#8a6a40" />
      )}
      <g clipPath={`url(#clip${id})`}>
        {contents === 'liquid' && (
          <motion.path d={s.fill} fill={color} opacity={0.88} animate={{ y: [0, -1.5, 0] }} transition={{ duration: 2.4, repeat: Infinity }} />
        )}
        {contents === 'powder' && (
          <g>
            <path d={s.fill} fill={color} />
            {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={10 + ((i * 37) % 40)} cy={100 + ((i * 13) % 16)} r="1" fill="#fff" opacity="0.6" />)}
          </g>
        )}
        {contents === 'leaves' && (
          <g fill={color}>
            {Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={8 + i * 5.5} cy={100 + (i % 3) * 5} rx="6" ry="2.6" transform={`rotate(${(i * 47) % 180 - 90} ${8 + i * 5.5} ${100 + (i % 3) * 5})`} />)}
          </g>
        )}
        {contents === 'strand' && <path d="M30 112 C20 104 40 96 30 88 C20 80 40 72 30 64" stroke={color} strokeWidth="1.6" fill="none" style={{ filter: 'drop-shadow(0 0 2px #fff)' }} />}
      </g>
      <path d={s.body} fill={`url(#glass${id})`} stroke="rgba(230,240,255,0.55)" strokeWidth="1.2" />
      {label !== undefined && (
        <g>
          <rect x="4" y="74" width="52" height={label ? 16 : 0} rx="1.5" fill="#efe0bd" stroke="#8a6a3a" strokeWidth="0.6" />
        </g>
      )}
      {numeral && <text x="30" y="128" textAnchor="middle" fontFamily="Cinzel" fontSize="9" fill="#f2d78d">{numeral}</text>}
    </svg>
  );
}

function Shelf({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative rounded-lg px-3 pb-6 pt-4" style={{ background: 'linear-gradient(#2a1a10, #1a0f08)', boxShadow: 'inset 0 0 30px rgba(0,0,0,0.8), 0 10px 30px rgba(0,0,0,0.5)' }}>
      <div className="flex flex-wrap items-end justify-around gap-2">{children}</div>
      <div className="absolute inset-x-0 bottom-0 h-5 rounded-b-lg" style={{ background: 'linear-gradient(#6b4423, #3a2414)' }} />
    </div>
  );
}

function LabelShelf({ data, act }: PuzzleProps) {
  const [sel, setSel] = useState<number | null>(null);
  const nameOf = (id: string | null) => data.labels.find((l: any) => l.id === id)?.name;
  const used = new Set(data.bottles.map((b: any) => b.label).filter(Boolean));
  return (
    <div className="space-y-5">
      <Shelf>
        {data.bottles.map((b: any) => (
          <motion.button key={b.pos} onClick={() => { setSel(b.pos); audio.sfx('tap'); }} whileHover={{ y: -6 }} className={`relative flex flex-col items-center rounded-md px-1 pt-2 ${sel === b.pos ? 'bg-gold/15 ring-2 ring-gold-light' : ''}`} aria-label={`Bottle ${b.numeral}`}>
            <Bottle {...b} label={b.label} size={54} />
            <span className={`-mt-1 min-h-[2.2em] max-w-24 text-center font-hand text-sm leading-tight ${b.label ? 'text-parchment' : 'italic text-parchment/35'}`}>{nameOf(b.label) ?? 'no label'}</span>
          </motion.button>
        ))}
      </Shelf>
      <Card>
        <p className="mb-3 font-heading text-xs uppercase tracking-[0.25em] text-gold/80">{sel === null ? 'Tap a bottle, then choose its label' : `Label for bottle ${data.bottles[sel].numeral}`}</p>
        <div className="flex flex-wrap gap-2">
          {data.labels.map((l: any) => (
            <button
              key={l.id}
              disabled={sel === null}
              onClick={() => {
                act({ type: 'assign', pos: sel, label: l.id });
                setSel(sel !== null && sel < data.bottles.length - 1 ? sel + 1 : null);
              }}
              className={`rounded border px-3 py-1.5 font-hand text-lg transition disabled:opacity-40 ${used.has(l.id) ? 'border-gold/30 bg-parchment/60 text-ink/70' : 'border-ink/40 bg-parchment text-ink hover:-translate-y-0.5 hover:shadow-lg'}`}
            >
              {l.name}
            </button>
          ))}
          {sel !== null && data.bottles[sel].label && (
            <button onClick={() => act({ type: 'assign', pos: sel, label: null })} className="rounded border border-white/20 px-3 py-1.5 text-parchment/70 hover:border-white/50">
              peel off
            </button>
          )}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <MagicButton onClick={() => act({ type: 'check' })}>Press the labels on</MagicButton>
          {data.lastCorrect !== null && <span className="italic text-parchment/70">Last attempt: {data.lastCorrect} of 6 held.</span>}
        </div>
      </Card>
    </div>
  );
}

function FieldGuide({ data, view }: PuzzleProps) {
  const nameOf = (id: string | null) => data.labels.find((l: any) => l.id === id)?.name;
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
      <div className="parchment rounded-md p-5 md:p-8">
          <div className="pointer-events-none absolute inset-y-4 left-1/2 hidden w-px bg-[rgba(80,50,20,0.25)] md:block" aria-hidden />
        <p className="text-center font-heading text-sm uppercase tracking-[0.25em] text-wine">Vane&rsquo;s Field Guide to the Store Cupboard</p>
        <p className="mb-4 text-center text-sm italic text-ink/60">"Know your ingredients by sight. Labels are for the incompetent." — C.V.</p>
        <div className="grid gap-4 md:grid-cols-2">
          {data.guide.map((g: any) => (
            <div key={g.id} className="border-b border-ink/15 pb-2">
              <p className="font-hand text-xl text-wine">{g.name}</p>
              <p className="text-ink">{g.text}</p>
              <p className="text-sm italic text-ink/60">{g.lore}</p>
            </div>
          ))}
        </div>
      </div>
      <Card>
        <p className="font-heading text-xs uppercase tracking-[0.25em] text-gold/80">{partnerName(view)}&rsquo;s shelf</p>
        <p className="mb-2 text-sm italic text-parchment/60">The labels they have stuck on so far:</p>
        <ul className="space-y-1">
          {data.assigned.map((a: any) => (
            <li key={a.numeral} className="flex justify-between border-b border-white/10 py-1">
              <span className="font-heading text-gold-light">{a.numeral}</span>
              <span className={a.label ? 'text-parchment' : 'italic text-parchment/35'}>{nameOf(a.label) ?? '—'}</span>
            </li>
          ))}
        </ul>
        {data.lastCorrect !== null && <p className="mt-3 italic text-parchment/70">Last attempt: {data.lastCorrect} of 6 held.</p>}
      </Card>
    </div>
  );
}

export function C2Labels(p: PuzzleProps) {
  return p.data.role === 'shelf' ? <LabelShelf {...p} /> : <FieldGuide {...p} />;
}

export function Cauldron({ color, flame, progress, total, done, stirring }: { color: string; flame: number; progress: number; total: number; done: boolean; stirring?: number }) {
  return (
    <div className="relative mx-auto h-64 w-72 md:h-80 md:w-96">
      {/* steam */}
      <div className="absolute inset-x-0 top-0 h-32">
        {Array.from({ length: done ? 10 : 5 }, (_, i) => (
          <motion.div
            key={i}
            className="absolute bottom-0 h-16 w-16 rounded-full"
            style={{ left: `${30 + (i * 37) % 40}%`, background: `radial-gradient(circle, ${done ? 'rgba(255,190,200,0.5)' : 'rgba(220,230,220,0.25)'}, transparent 70%)` }}
            animate={{ y: [0, -110], opacity: [0, 0.8, 0], scale: [0.6, 1.6] }}
            transition={{ duration: 3.5, delay: i * 0.6, repeat: Infinity }}
          />
        ))}
        {done && (
          <motion.svg viewBox="0 0 100 90" className="absolute left-1/2 top-0 h-24 w-24 -translate-x-1/2" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: [0, 1, 0.8], scale: 1 }} transition={{ duration: 2 }}>
            <path d="M50 84 C20 60 6 44 6 28 A20 20 0 0 1 50 20 A20 20 0 0 1 94 28 C94 44 80 60 50 84 Z" fill="rgba(255,180,190,0.35)" stroke="rgba(255,220,225,0.8)" strokeWidth="2" />
          </motion.svg>
        )}
      </div>
      <svg viewBox="0 0 300 240" className="absolute inset-x-0 bottom-0 h-auto w-full">
        <defs>
          <radialGradient id="brew" cx="50%" cy="40%">
            <stop offset="0" stopColor={color} stopOpacity="1" />
            <stop offset="1" stopColor={color} stopOpacity="0.7" />
          </radialGradient>
          <linearGradient id="iron" x1="0" x2="1">
            <stop offset="0" stopColor="#1a1a1e" />
            <stop offset="0.4" stopColor="#3a3a42" />
            <stop offset="1" stopColor="#0d0d10" />
          </linearGradient>
        </defs>
        {/* fire */}
        {flame > 0 &&
          Array.from({ length: 3 + flame * 2 }, (_, i) => (
            <motion.path
              key={i}
              d={`M${100 + i * (100 / (2 + flame * 2))} 232 q-10 -${14 + flame * 10} 0 -${24 + flame * 16} q10 ${12 + flame * 8} 0 ${24 + flame * 16} z`}
              fill={i % 2 ? '#ffb340' : '#ff6a1a'}
              animate={{ scaleY: [1, 1.25, 0.9, 1] }}
              style={{ originY: '232px' }}
              transition={{ duration: 0.5 + (i % 3) * 0.15, repeat: Infinity }}
            />
          ))}
        <rect x="80" y="226" width="140" height="10" rx="3" fill="#2a1a10" />
        {/* pot */}
        <path d="M40 90 Q40 220 150 222 Q260 220 260 90 Z" fill="url(#iron)" />
        <ellipse cx="150" cy="90" rx="112" ry="24" fill="#26262c" stroke="#4a4a54" strokeWidth="5" />
        <motion.ellipse cx="150" cy="92" rx="100" ry="18" fill="url(#brew)" animate={{ fill: color }} transition={{ duration: 1.2 }} />
        <ellipse cx="150" cy="92" rx="100" ry="18" fill="none" stroke="rgba(255,255,255,0.15)" />
        {/* bubbles */}
        {Array.from({ length: 6 + flame * 3 }, (_, i) => (
          <motion.circle key={i} cx={70 + ((i * 53) % 160)} cy={92} r={3 + (i % 3) * 2} fill="rgba(255,255,255,0.35)" animate={{ cy: [96, 84], opacity: [0, 0.9, 0], r: [2, 6] }} transition={{ duration: 1.4 - flame * 0.2, delay: (i * 0.23) % 1.4, repeat: Infinity }} />
        ))}
        {/* spoon */}
        <motion.g key={stirring} initial={{ rotate: 0 }} animate={{ rotate: stirring ? 360 : 0 }} transition={{ duration: 0.9 }} style={{ originX: '150px', originY: '92px' }}>
          <path d="M180 92 L230 10" stroke="#6b4a2a" strokeWidth="7" strokeLinecap="round" />
        </motion.g>
        <path d="M30 86 Q20 120 40 130 M270 86 Q280 120 260 130" stroke="#3a3a42" strokeWidth="6" fill="none" />
      </svg>
      <div className="absolute -bottom-2 left-1/2 flex -translate-x-1/2 gap-1.5">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={`h-2 w-2 rounded-full ${i < progress ? 'bg-gold-light shadow-[0_0_6px_#f2d78d]' : 'bg-white/20'}`} />
        ))}
      </div>
    </div>
  );
}

function RecipeCard({ recipe, title }: { recipe: { numeral: string; text: string }[]; title: string }) {
  const all = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  return (
    <div className="parchment relative rounded-md p-4 md:p-5" style={{ clipPath: 'polygon(0 0, 100% 0, 97% 12%, 100% 26%, 96% 40%, 100% 55%, 97% 70%, 100% 85%, 96% 100%, 0 100%)' }}>
      <p className="mb-2 font-heading text-xs uppercase tracking-[0.2em] text-wine">{title}</p>
      <ol className="space-y-1.5 pr-4 font-hand text-[1.05rem] leading-snug md:text-lg">
        {all.map((n) => {
          const l = recipe.find((x) => x.numeral === n);
          return (
            <li key={n} className={l ? 'text-ink' : 'italic text-ink/30'}>
              <span className="mr-1.5 font-heading text-wine">{n}.</span>
              {l ? l.text : '— torn away —'}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function C2Brew({ data, act, view }: PuzzleProps) {
  const [pouring, setPouring] = useState<string | null>(null);
  const [stirs, setStirs] = useState(0);
  const isA = data.role === 'ingredients';
  return (
    <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
      <div className="space-y-4">
        <RecipeCard recipe={data.recipe} title="Your half of the recipe" />
        <p className="text-sm italic text-parchment/70">
          {isA ? `Your lines describe the FIRE and the SPOON — read them to ${partnerName(view)}. You add the ingredients when they read you theirs.` : `Your lines name the INGREDIENTS — riddles, mostly. Read them to ${partnerName(view)}. You tend the fire and the spoon when they read you theirs.`}
        </p>
        {data.fails > 0 && <p className="text-sm text-ruby">Spoiled brews so far: {data.fails}. (Vane is keeping count.)</p>}
      </div>
      <div className="flex flex-col items-center gap-4">
        <Cauldron color={data.color} flame={data.flame} progress={data.progress} total={data.total} done={data.done} stirring={stirs} />
        <p className="font-heading text-xs uppercase tracking-[0.25em] text-gold/80">
          Recipe progress: {data.progress} / {data.total} · Flame: {['out', 'low', 'medium', 'high'][data.flame]}
        </p>
        {isA ? (
          <div className="w-full">
            <Shelf>
              {data.bottles.map((b: any) => (
                <motion.button
                  key={b.id}
                  className="flex flex-col items-center px-1 pt-1"
                  whileHover={{ y: -8, rotate: -4 }}
                  animate={pouring === b.id ? { rotate: [-0, -60, -60, 0], y: [0, -40, -40, 0] } : {}}
                  transition={{ duration: 1 }}
                  onClick={() => {
                    if (data.done) return;
                    setPouring(b.id);
                    audio.sfx('whoosh');
                    setTimeout(() => setPouring(null), 1000);
                    setTimeout(() => act({ type: 'add', ingredient: b.id }), 550);
                  }}
                  aria-label={`Add ${b.name}`}
                >
                  <Bottle {...b} label={b.id} size={44} />
                  <span className="max-w-20 text-center font-hand text-sm leading-tight text-parchment">{b.name}</span>
                </motion.button>
              ))}
            </Shelf>
          </div>
        ) : (
          <div className="grid w-full max-w-xl gap-4 sm:grid-cols-2">
            <Card>
              <p className="mb-2 font-heading text-xs uppercase tracking-[0.2em] text-gold/80">The flame</p>
              <div className="grid grid-cols-4 gap-1.5">
                {['Out', 'Low', 'Med', 'High'].map((l, i) => (
                  <button key={l} onClick={() => { audio.sfx('whoosh'); act({ type: 'flame', level: i }); }} className={`rounded border py-2 font-heading text-xs uppercase ${data.flame === i ? 'border-orange-300 bg-orange-500/30 text-orange-100 shadow-[0_0_12px_rgba(255,140,40,0.6)]' : 'border-white/20 text-parchment/70 hover:border-orange-300/60'}`}>
                    {l}
                  </button>
                ))}
              </div>
            </Card>
            <Card>
              <p className="mb-2 font-heading text-xs uppercase tracking-[0.2em] text-gold/80">The spoon</p>
              <div className="grid grid-cols-2 gap-2">
                <MagicButton size="sm" variant="ghost" onClick={() => { setStirs((s) => s + 1); act({ type: 'stir', dir: 'cw' }); }}>↻ Sunwise</MagicButton>
                <MagicButton size="sm" variant="ghost" onClick={() => { setStirs((s) => s + 1); act({ type: 'stir', dir: 'ccw' }); }}>↺ Against</MagicButton>
              </div>
              {data.stirs > 0 && <p className="mt-2 text-center text-sm italic text-parchment/70">Stirs this step: {data.stirs}</p>}
            </Card>
          </div>
        )}
        <AnimatePresence>{data.done && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-hand text-2xl text-pink-200">The Draught of Two Hearts shimmers rose-gold.</motion.p>}</AnimatePresence>
      </div>
    </div>
  );
}
