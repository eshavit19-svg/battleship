import { ShipType } from '../../types';

interface ShipPanelProps {
  ships: ShipType[];
  placedShips: string[];
  selectedShip: ShipType | null;
  onSelect: (ship: ShipType) => void;
}

export default function ShipPanel({ ships, placedShips, selectedShip, onSelect }: ShipPanelProps) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="font-['Orbitron'] text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
        Fleet
      </h3>
      {ships.map((ship) => {
        const placed = placedShips.includes(ship.id);
        const selected = selectedShip?.id === ship.id;

        return (
          <button
            key={ship.id}
            onClick={() => !placed && onSelect(ship)}
            disabled={placed}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg border text-left transition-all ${
              placed
                ? 'bg-slate-800/40 border-slate-700 opacity-50 cursor-default'
                : selected
                ? 'bg-cyan-900/50 border-cyan-500 ring-1 ring-cyan-500'
                : 'bg-slate-800 border-slate-600 hover:border-cyan-600 hover:bg-slate-700 cursor-pointer'
            }`}
          >
            <div className="flex gap-0.5 flex-shrink-0">
              {Array.from({ length: ship.size }).map((_, i) => (
                <div
                  key={i}
                  className={`w-4 h-4 rounded-sm ${
                    placed
                      ? 'bg-slate-600'
                      : selected
                      ? 'bg-cyan-400'
                      : 'bg-blue-500'
                  }`}
                />
              ))}
            </div>

            <div className="flex-1 min-w-0">
              <span className={`text-sm font-bold tracking-wide ${placed ? 'text-slate-500' : selected ? 'text-cyan-300' : 'text-white'}`}>
                {ship.name}
              </span>
              <span className="ml-2 text-xs text-slate-500">×{ship.size}</span>
            </div>

            {placed && (
              <span className="text-green-400 text-base flex-shrink-0">✓</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
