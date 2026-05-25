import { CellValue, Grid as GridType } from '../types';

interface GridProps {
  grid: GridType;
  interactive?: boolean;
  onCellClick?: (r: number, c: number) => void;
  onCellHover?: (r: number, c: number) => void;
  onCellLeave?: () => void;
  highlightCells?: [number, number][];
  highlightValid?: boolean;
  lastShot?: { row: number; col: number } | null;
}

const COL_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

function cellBase(value: CellValue): string {
  switch (value) {
    case 'ship': return 'bg-blue-600';
    case 'hit': return 'bg-red-500';
    case 'miss': return 'bg-slate-600';
    case 'sunk': return 'bg-red-900';
    default: return 'bg-slate-800';
  }
}

function cellContent(value: CellValue): string {
  if (value === 'hit') return '✕';
  if (value === 'miss') return '·';
  return '';
}

export default function Grid({
  grid,
  interactive = false,
  onCellClick,
  onCellHover,
  onCellLeave,
  highlightCells = [],
  highlightValid = true,
  lastShot,
}: GridProps) {
  const highlightSet = new Set(highlightCells.map(([r, c]) => `${r},${c}`));

  return (
    <div className="inline-block select-none">
      <div className="flex">
        <div className="w-6" />
        {COL_LABELS.map((label) => (
          <div
            key={label}
            className="w-8 h-6 flex items-center justify-center text-xs font-bold text-slate-400 font-mono"
          >
            {label}
          </div>
        ))}
      </div>

      {grid.map((row, r) => (
        <div key={r} className="flex">
          <div className="w-6 h-8 flex items-center justify-center text-xs font-bold text-slate-400 font-mono">
            {r + 1}
          </div>
          {row.map((cell, c) => {
            const key = `${r},${c}`;
            const isHighlighted = highlightSet.has(key);
            const isLastShot = lastShot?.row === r && lastShot?.col === c;

            let highlightClass = '';
            if (isHighlighted) {
              highlightClass = highlightValid
                ? 'bg-cyan-400/50 border-cyan-400'
                : 'bg-red-400/50 border-red-400';
            }

            const base = isHighlighted ? '' : cellBase(cell);
            const border = isHighlighted
              ? 'border border-current'
              : 'border border-slate-700';
            const cursor = interactive ? 'cursor-crosshair' : 'cursor-default';
            const ring = isLastShot ? 'ring-2 ring-yellow-400 ring-inset z-10' : '';

            return (
              <div
                key={c}
                className={`w-8 h-8 flex items-center justify-center text-xs font-bold relative transition-colors duration-75 ${base} ${border} ${highlightClass} ${cursor} ${ring}`}
                onClick={() => interactive && onCellClick?.(r, c)}
                onMouseEnter={() => interactive && onCellHover?.(r, c)}
                onMouseLeave={() => interactive && onCellLeave?.()}
              >
                <span className={cell === 'hit' || cell === 'sunk' ? 'text-white' : cell === 'miss' ? 'text-slate-400' : ''}>
                  {isHighlighted ? '' : cellContent(cell)}
                </span>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
