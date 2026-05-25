interface WaitingScreenProps {
  roomId: string;
}

export default function WaitingScreen({ roomId }: WaitingScreenProps) {
  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-800 border border-slate-700 rounded-2xl p-10 shadow-2xl shadow-black/60 text-center">
        <h2 className="font-['Orbitron'] text-2xl font-bold text-cyan-400 tracking-wider mb-8 uppercase">
          Waiting for Opponent
        </h2>

        <p className="text-slate-400 text-sm uppercase tracking-widest mb-3">
          Share this code with your opponent
        </p>

        <div className="bg-slate-900 border-2 border-cyan-500 rounded-xl px-8 py-5 mb-8 inline-block">
          <span className="font-['Orbitron'] text-4xl font-black text-yellow-400 tracking-[0.3em]">
            {roomId}
          </span>
        </div>

        <div className="flex justify-center gap-2 mb-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-3 h-3 rounded-full bg-cyan-500 animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
        <p className="text-slate-500 text-xs uppercase tracking-widest">
          Scanning for fleet...
        </p>
      </div>
    </div>
  );
}
