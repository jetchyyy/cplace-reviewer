import React from 'react';
import { useReducedMotion } from 'framer-motion';
import type { SnlBoard as SnlBoardType, SnlPlayer } from '../../game/snakesLadders';

interface SnlBoardProps {
  board: SnlBoardType;
  players: SnlPlayer[];
  activeTurn: number;
}

const CELL = 50;
const SIZE = 400;

/** Maps square 1..64 (serpentine from bottom-left) to SVG center coordinates. */
function squareCenter(sq: number): { x: number; y: number } {
  const clamped = Math.max(1, Math.min(64, sq));
  const rowFromBottom = Math.floor((clamped - 1) / 8);
  const row = 7 - rowFromBottom;
  const colInRow = (clamped - 1) % 8;
  const col = rowFromBottom % 2 === 0 ? colInRow : 7 - colInRow;
  return { x: col * CELL + CELL / 2, y: row * CELL + CELL / 2 };
}

function Ladder({ from, to }: { from: number; to: number }) {
  const a = squareCenter(from);
  const b = squareCenter(to);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * 6;
  const ny = (dx / len) * 6;
  const rungs = Math.max(3, Math.floor(len / 18));

  return (
    <g stroke="#FF6F07" strokeWidth={2.5} strokeLinecap="round" opacity={0.85}>
      <line x1={a.x + nx} y1={a.y + ny} x2={b.x + nx} y2={b.y + ny} />
      <line x1={a.x - nx} y1={a.y - ny} x2={b.x - nx} y2={b.y - ny} />
      {Array.from({ length: rungs }, (_, i) => {
        const t = (i + 1) / (rungs + 1);
        const rx = a.x + dx * t;
        const ry = a.y + dy * t;
        return <line key={i} x1={rx + nx} y1={ry + ny} x2={rx - nx} y2={ry - ny} strokeWidth={2} />;
      })}
    </g>
  );
}

function Snake({ from, to }: { from: number; to: number }) {
  const a = squareCenter(from);
  const b = squareCenter(to);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * 14;
  const ny = (dx / len) * 14;
  const c1x = a.x + dx * 0.33 + nx;
  const c1y = a.y + dy * 0.33 + ny;
  const c2x = a.x + dx * 0.66 - nx;
  const c2y = a.y + dy * 0.66 - ny;

  return (
    <g className="stroke-navy dark:stroke-mist" fill="none" opacity={0.8}>
      <path d={`M ${a.x} ${a.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${b.x} ${b.y}`} strokeWidth={3.5} strokeLinecap="round" />
      <circle cx={a.x} cy={a.y} r={5} className="fill-navy dark:fill-mist" stroke="none" />
    </g>
  );
}

const OFFSETS = [
  { dx: -9, dy: -9 },
  { dx: 9, dy: -9 },
  { dx: -9, dy: 9 },
  { dx: 9, dy: 9 },
];

export const SnlBoard: React.FC<SnlBoardProps> = ({ board, players, activeTurn }) => {
  const reduced = useReducedMotion();

  const squares = Array.from({ length: 64 }, (_, i) => i + 1);
  const bySquare = new Map<number, number[]>();
  players.forEach((p, idx) => {
    bySquare.set(p.position, [...(bySquare.get(p.position) ?? []), idx]);
  });

  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      className="w-full max-w-[460px] mx-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 select-none"
      role="img"
      aria-label="Snakes and Ladders 8 by 8 board"
    >
      {squares.map((sq) => {
        const { x, y } = squareCenter(sq);
        const rx = x - CELL / 2;
        const ry = y - CELL / 2;
        const row = Math.floor(ry / CELL);
        const col = Math.floor(rx / CELL);
        const alt = (row + col) % 2 === 1;
        const isLadder = board.ladders[sq] !== undefined;
        const isSnake = board.snakes[sq] !== undefined;
        return (
          <g key={sq}>
            <rect
              x={rx}
              y={ry}
              width={CELL}
              height={CELL}
              className={
                sq === 64
                  ? 'fill-blue-100 dark:fill-blue-950/60'
                  : alt
                    ? 'fill-slate-100 dark:fill-slate-800/70'
                    : 'fill-white dark:fill-slate-900'
              }
              strokeWidth={0.5}
              stroke="currentColor"
              strokeOpacity={0.12}
            />
            <text
              x={rx + 4}
              y={ry + 12}
              fontSize={9}
              fontWeight={sq === 1 || sq === 64 ? 700 : 500}
              className={
                isLadder
                  ? 'fill-blue-600 dark:fill-blue-400'
                  : isSnake
                    ? 'fill-slate-700 dark:fill-slate-200'
                    : 'fill-slate-500 dark:fill-slate-400'
              }
            >
              {sq}
            </text>
          </g>
        );
      })}

      {Object.entries(board.ladders).map(([from, to]) => (
        <Ladder key={`l-${from}`} from={Number(from)} to={to} />
      ))}
      {Object.entries(board.snakes).map(([from, to]) => (
        <Snake key={`s-${from}`} from={Number(from)} to={to} />
      ))}

      {players.map((p, idx) => {
        const { x, y } = squareCenter(p.position);
        const group = bySquare.get(p.position) ?? [idx];
        const slot = group.indexOf(idx);
        const off = group.length > 1 ? OFFSETS[slot % OFFSETS.length] : { dx: 0, dy: 0 };
        const tx = x + off.dx;
        const ty = y + off.dy;
        const isEmber = p.color.toUpperCase() === '#FF6F07';
        const label = p.isOdy ? 'ODY' : (p.name.trim()[0] || `P${idx + 1}`).toUpperCase();

        return (
          <g
            key={`${p.name}-${idx}`}
            style={{
              transform: `translate(${tx}px, ${ty}px)`,
              transition: reduced ? undefined : 'transform 280ms ease-out',
            }}
          >
            {idx === activeTurn && (
              <circle r={14} fill="none" stroke="#FF6F07" strokeWidth={2} strokeDasharray="3 2" />
            )}
            <circle
              r={11}
              fill={p.color}
              stroke={p.isOdy ? '#152839' : '#FFFFFF'}
              strokeWidth={1.75}
            />
            <text
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={p.isOdy ? 7.5 : 9.5}
              fontWeight={700}
              fill={p.isOdy || isEmber ? '#152839' : '#FFFFFF'}
            >
              {label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export default SnlBoard;
