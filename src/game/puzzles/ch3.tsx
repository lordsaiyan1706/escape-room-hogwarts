import { motion } from 'framer-motion';
import { FILES, toXY } from '../../../shared/chess';
import { useSettings } from '../../settings';
import { Bust, NPC } from '../../ui/Bust';
import { ChessPiece, PIECE_NAMES } from '../../ui/Glyphs';
import { Card, partnerName, type PuzzleProps } from './widgets';

function Board({ data, onMove }: { data: any; onMove?: (sq: string) => void }) {
  const { reducedMotion } = useSettings();
  const mover = data.role === 'mover';
  const black = new Map<string, string>(data.black.map((p: any) => [p.sq, p.type]));
  const threats = new Set<string>(data.threats);
  const moves = new Set<string>(data.moves);
  const trail: string[] = data.trail;
  const squares: string[] = [];
  for (let r = 7; r >= 0; r--) for (let f = 0; f < 8; f++) squares.push(FILES[f] + (r + 1));

  return (
    <div className="mx-auto w-full max-w-[min(92vw,560px)]" style={{ perspective: 1100 }}>
      <motion.div
        className="relative rounded-md p-3 md:p-4"
        style={{ background: 'linear-gradient(135deg,#3a2a1a,#1a120a)', boxShadow: '0 30px 60px rgba(0,0,0,0.7), inset 0 0 0 2px #8a6a2a', transformStyle: 'preserve-3d' }}
        initial={reducedMotion ? false : { rotateX: 35, y: 40, opacity: 0 }}
        animate={{ rotateX: reducedMotion ? 0 : 14, y: 0, opacity: 1 }}
        transition={{ duration: 1.4, ease: 'easeOut' }}
      >
        <div className="grid grid-cols-[1.2rem_repeat(8,1fr)] gap-0">
          {squares.map((sq, i) => {
            const [x, y] = toXY(sq);
            const dark = (x + y) % 2 === 0;
            const isPos = data.pos === sq;
            const isGoal = data.goal === sq;
            const blackType = black.get(sq);
            const legal = mover && moves.has(sq);
            const trailIdx = trail.indexOf(sq);
            return (
              <div key={sq} className="contents">
                {x === 0 && <div className="grid place-items-center font-heading text-[10px] text-gold/70" style={{ gridColumn: 1, gridRow: 8 - y }}>{y + 1}</div>}
                <button
                  disabled={!legal}
                  onClick={() => legal && onMove?.(sq)}
                  aria-label={`${sq.toUpperCase()}${blackType ? ` black ${PIECE_NAMES[blackType]}` : ''}${isGoal ? ' goal' : ''}`}
                  className={`relative aspect-square ${dark ? 'bg-[#2c2f3d]' : 'bg-[#d8cfbb]'} ${legal ? 'cursor-pointer' : ''}`}
                  style={{ gridColumn: x + 2, gridRow: 8 - y }}
                >
                  {threats.has(sq) && !blackType && <span className="absolute inset-0 bg-red-600/45" />}
                  {trailIdx >= 0 && !isPos && <span className="absolute inset-[30%] rounded-full bg-gold/50" />}
                  {isGoal && <span className="anim-pulse absolute inset-1 rounded-sm border-2 border-gold-light bg-gold/30" />}
                  {legal && <span className="absolute inset-[22%] rounded-full border-2 border-sky-200/90 bg-sky-300/30 shadow-[0_0_10px_rgba(150,200,255,0.8)]" />}
                  {blackType && (
                    <motion.div className="absolute inset-0 grid place-items-center" initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
                      <ChessPiece type={blackType} color="black" size={40} className="h-[88%] w-[88%] drop-shadow-[0_4px_4px_rgba(0,0,0,0.6)]" />
                    </motion.div>
                  )}
                  {isPos && (
                    <motion.div layoutId="whitePiece" className="absolute inset-0 z-10 grid place-items-center" transition={{ type: 'spring', stiffness: 220, damping: 18 }}>
                      <ChessPiece type={data.piece} color="white" size={44} className="h-[95%] w-[95%] drop-shadow-[0_0_8px_rgba(255,240,200,0.9)]" />
                    </motion.div>
                  )}
                </button>
              </div>
            );
          })}
          {FILES.split('').map((f, i) => (
            <div key={f} className="pt-1 text-center font-heading text-[10px] uppercase text-gold/70" style={{ gridColumn: i + 2, gridRow: 9 }}>
              {f}
            </div>
          ))}
        </div>
        {/* the mist */}
        {mover && (
          <div className="pointer-events-none absolute inset-3 overflow-hidden md:inset-4">
            {Array.from({ length: 7 }, (_, i) => (
              <motion.div
                key={i}
                className="absolute h-48 w-72 rounded-full"
                style={{ left: `${(i * 23) % 80 - 20}%`, top: `${(i * 31) % 90 - 10}%`, background: 'radial-gradient(ellipse, rgba(200,210,235,0.32), transparent 70%)' }}
                animate={reducedMotion ? undefined : { x: [0, 40, 0], y: [0, -15, 0] }}
                transition={{ duration: 9 + i, repeat: Infinity, ease: 'easeInOut' }}
              />
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}

export function ChessStep({ data, act, view }: PuzzleProps) {
  const mover = data.role === 'mover';
  const pieceName = data.piece === 'N' ? 'knight' : 'king';
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1fr_300px]">
      <Board data={data} onMove={(sq) => act({ type: 'move', to: sq })} />
      <div className="space-y-4">
        <Card className="flex items-center gap-3">
          <Bust spec={NPC.queen} expression="warm" size={70} />
          <p className="font-hand text-lg leading-snug text-parchment">
            {mover ? `"The mist is yours, little ${pieceName}. Trust the voice of the one who can see."` : `"You see what the ${pieceName} cannot. Be its eyes."`}
          </p>
        </Card>
        <Card>
          <p className="font-heading text-xs uppercase tracking-[0.25em] text-gold/80">{mover ? 'You move' : 'You see'}</p>
          <p className="mt-1 text-parchment/85">
            {mover
              ? `Blue circles show where your ${pieceName} can go. ${partnerName(view)} can see which of them are safe. Ask before every move!`
              : `${partnerName(view)} cannot see the black pieces. Tell them which square to move to next — by its letter and number, like "C3".`}
          </p>
          <div className="mt-3 rounded border border-white/10 bg-black/30 p-3 text-sm text-parchment/80">
            <p className="mb-1 font-heading text-[11px] uppercase tracking-[0.2em] text-gold/70">How the pieces strike</p>
            <ul className="space-y-0.5">
              <li><b>Knight</b> — an L: two squares one way, one square sideways. Leaps over anything.</li>
              <li><b>King</b> — one square in any direction.</li>
              <li><b>Rook</b> — any distance along its row or column.</li>
              <li><b>Bishop</b> — any distance diagonally.</li>
              <li><b>Queen</b> — rook and bishop together.</li>
              <li><b>Black pawn</b> — one square diagonally downward (toward row 1).</li>
              <li>Pieces block the lines of rooks, bishops and queens.</li>
            </ul>
          </div>
          <p className="mt-3 text-sm italic text-parchment/60">
            Start {data.start.toUpperCase()} → goal {data.goal.toUpperCase()} · current square {data.pos.toUpperCase()} · times struck: {data.captures}
          </p>
          {!mover && data.threats.length > 0 && <p className="mt-1 text-sm text-red-300">Red squares are under attack.</p>}
        </Card>
      </div>
    </div>
  );
}
