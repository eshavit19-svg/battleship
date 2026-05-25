import { useState } from 'react';

interface LobbyScreenProps {
  name: string;
  joinCode: string;
  error: string;
  setName: (name: string) => void;
  setJoinCode: (code: string) => void;
  createRoom: () => void;
  joinRoom: () => void;
  playAI: () => void;
}

export default function LobbyScreen({
  name,
  joinCode,
  error,
  setName,
  setJoinCode,
  createRoom,
  joinRoom,
  playAI,
}: LobbyScreenProps) {
  const [showJoin, setShowJoin] = useState(false);

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-800 border border-slate-700 rounded-2xl p-8 shadow-2xl shadow-black/60">
        <h1 className="font-['Orbitron'] text-4xl font-black text-center text-cyan-400 tracking-widest mb-2">
          ⚓ BATTLESHIP
        </h1>
        <p className="text-center text-slate-500 text-sm mb-8 tracking-wider uppercase">
          Naval Combat Simulator
        </p>

        <div className="mb-6">
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
            Your Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="w-full bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors"
          />
        </div>

        {error && (
          <div className="mb-4 px-4 py-3 bg-red-900/40 border border-red-700 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-3">
          <button
            onClick={playAI}
            className="w-full py-3 bg-yellow-500 hover:bg-yellow-400 text-slate-900 font-bold rounded-lg tracking-wider uppercase transition-colors"
          >
            Play vs Computer
          </button>

          <button
            onClick={createRoom}
            className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-lg tracking-wider uppercase transition-colors"
          >
            Create Room
          </button>

          <button
            onClick={() => setShowJoin((v) => !v)}
            className="w-full py-3 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-lg tracking-wider uppercase transition-colors"
          >
            Join Room
          </button>
        </div>

        {showJoin && (
          <div className="mt-4 flex gap-2">
            <input
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="Room code"
              className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 uppercase tracking-widest font-mono transition-colors"
              onKeyDown={(e) => e.key === 'Enter' && joinRoom()}
            />
            <button
              onClick={joinRoom}
              className="px-5 py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-lg uppercase tracking-wider transition-colors"
            >
              Join
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
