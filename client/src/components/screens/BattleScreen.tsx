import { useRef, useEffect } from 'react';
import { RoomState, LogEntry } from '../../types';
import GridComponent from '../Grid';

interface BattleScreenProps {
  myId: string;
  roomState: RoomState;
  log: LogEntry[];
  lastShot: { row: number; col: number } | null;
  fireShot: (row: number, col: number) => void;
  goToMenu: () => void;
}

function logEntryColor(type: LogEntry['type']): string {
  switch (type) {
    case 'hit': return 'text-red-400';
    case 'sunk': return 'text-red-300 font-bold';
    case 'miss': return 'text-slate-400';
    default: return 'text-cyan-400';
  }
}

function logEntryIcon(type: LogEntry['type']): string {
  switch (type) {
    case 'hit': return '💥';
    case 'sunk': return '🚢';
    case 'miss': return '💦';
    default: return '📡';
  }
}

export default function BattleScreen({
  myId,
  roomState,
  log,
  lastShot,
  fireShot,
  goToMenu,
}: BattleScreenProps) {
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [log]);

  const { myGrid, opponentGrid, isMyTurn, opponentName } = roomState;

  const emptyGrid = Array.from({ length: 10 }, () =>
    Array.from({ length: 10 }, () => 'empty' as const)
  );

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col p-4 gap-4">
      <div className="flex items-center justify-between">
        <h2 className="font-['Orbitron'] text-xl font-bold text-cyan-400 tracking-wider uppercase">
          Battle
        </h2>

        <div className={`px-4 py-2 rounded-lg text-sm font-bold uppercase tracking-wider ${
          isMyTurn
            ? 'bg-cyan-900/60 border border-cyan-500 text-cyan-400 animate-pulse'
            : 'bg-slate-800 border border-slate-600 text-slate-400'
        }`}>
          {isMyTurn ? 'Your Turn' : `${opponentName ?? 'Opponent'}'s Turn`}
        </div>

        <button
          onClick={goToMenu}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-lg text-sm text-slate-400 uppercase tracking-wider transition-colors"
        >
          Surrender
        </button>
      </div>

      <div className="flex flex-col xl:flex-row gap-6 flex-1 items-start justify-center">
        <div className="flex flex-col xl:flex-row gap-8 items-start">
          <div className="flex flex-col items-center gap-2">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
              Your Waters
            </p>
            <GridComponent
              grid={myGrid}
              interactive={false}
            />
          </div>

          <div className="flex flex-col items-center gap-2">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
              Enemy Waters {isMyTurn && <span className="text-cyan-400">— Click to fire</span>}
            </p>
            <GridComponent
              grid={opponentGrid ?? emptyGrid}
              interactive={isMyTurn}
              onCellClick={(r, c) => isMyTurn && fireShot(r, c)}
              lastShot={lastShot}
            />
          </div>
        </div>

        <div className="flex flex-col w-full xl:w-64 xl:self-stretch">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
            Battle Log
          </p>
          <div
            ref={logRef}
            className="flex-1 bg-slate-800/60 border border-slate-700 rounded-xl p-3 overflow-y-auto min-h-48 xl:min-h-0 max-h-96 xl:max-h-none flex flex-col gap-1"
          >
            {log.length === 0 && (
              <p className="text-slate-600 text-xs italic">No events yet...</p>
            )}
            {log.map((entry, i) => (
              <div key={i} className={`flex items-start gap-2 text-xs ${logEntryColor(entry.type)}`}>
                <span className="flex-shrink-0">{logEntryIcon(entry.type)}</span>
                <span className="leading-relaxed">{entry.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
