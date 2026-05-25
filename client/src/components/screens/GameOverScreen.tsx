import { RoomState } from '../../types';

interface GameOverScreenProps {
  myId: string;
  roomState: RoomState;
  restart: () => void;
  goToMenu: () => void;
}

export default function GameOverScreen({ myId, roomState, restart, goToMenu }: GameOverScreenProps) {
  const won = roomState.winner === myId;

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-800 border border-slate-700 rounded-2xl p-10 shadow-2xl shadow-black/60 text-center">
        <div className="text-6xl mb-4">{won ? '🏆' : '💀'}</div>

        <h2 className={`font-['Orbitron'] text-4xl font-black tracking-wider uppercase mb-3 ${
          won ? 'text-yellow-400' : 'text-red-500'
        }`}>
          {won ? 'Victory!' : 'Defeated'}
        </h2>

        <p className="text-slate-400 text-sm mb-10">
          {won
            ? `You sank ${roomState.opponentName ?? 'the opponent'}'s entire fleet.`
            : `${roomState.opponentName ?? 'Your opponent'} sank your entire fleet.`}
        </p>

        <div className="flex flex-col gap-3">
          <button
            onClick={restart}
            className="w-full py-4 bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-['Orbitron'] font-bold text-sm tracking-widest uppercase rounded-xl transition-colors shadow-lg shadow-cyan-500/20"
          >
            Play Again
          </button>
          <button
            onClick={goToMenu}
            className="w-full py-3 bg-slate-700 hover:bg-slate-600 text-white font-bold text-sm tracking-wider uppercase rounded-xl transition-colors border border-slate-600"
          >
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
