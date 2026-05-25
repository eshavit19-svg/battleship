import { useEffect, useState } from 'react';

interface Shot {
  shooterId: string;
  row: number;
  col: number;
  result: string;
  ts: number;
}

interface HistoryResponse {
  roomId: string;
  phase: string;
  shots: Shot[];
}

interface Props {
  roomId: string;
  myName: string;
  opponentName: string;
}

const COL_LETTERS = 'ABCDEFGHIJ';

function formatShot(shot: Shot, myName: string, opponentName: string): string {
  const col = COL_LETTERS[shot.col] ?? shot.col;
  const coord = `${col}${shot.row + 1}`;
  const shooter = shot.shooterId === '__AI__' ? opponentName : myName;
  const verb = shot.result === 'miss' ? 'missed' : 'hit';
  return `${shooter} ${verb} at ${coord}`;
}

export default function HistoryPanel({ roomId, myName, opponentName }: Props) {
  const [shots, setShots] = useState<Shot[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetchHistory() {
      try {
        const res = await fetch(`/api/rooms/${roomId}/history`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: HistoryResponse = await res.json();
        if (!cancelled) { setShots(data.shots); setError(null); }
      } catch {
        if (!cancelled) setError('Could not load history');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchHistory();
    const interval = setInterval(fetchHistory, 5000);
    return () => { cancelled = true; clearInterval(interval); };
  }, [roomId]);

  return (
    <div className="bg-gray-900 rounded p-2 text-xs font-mono max-h-48 overflow-y-auto w-full">
      <p className="text-gray-400 mb-1 uppercase tracking-wide">Shot History</p>
      {loading && <p className="text-gray-500">Loading...</p>}
      {error && <p className="text-red-400">{error}</p>}
      {!loading && !error && shots.length === 0 && (
        <p className="text-gray-600">No shots fired yet.</p>
      )}
      {shots.map((shot, i) => (
        <p key={shot.ts + '-' + i} className={shot.result === 'miss' ? 'text-gray-400' : 'text-yellow-400'}>
          {formatShot(shot, myName, opponentName)}
        </p>
      ))}
    </div>
  );
}
