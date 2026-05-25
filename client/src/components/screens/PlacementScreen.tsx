import { RoomState, ShipType, Grid } from '../../types';
import GridComponent from '../Grid';
import ShipPanel from '../placement/ShipPanel';

const SHIP_TYPES: ShipType[] = [
  { id: 'carrier', name: 'Carrier', size: 5 },
  { id: 'battleship', name: 'Battleship', size: 4 },
  { id: 'cruiser', name: 'Cruiser', size: 3 },
  { id: 'submarine', name: 'Submarine', size: 3 },
  { id: 'destroyer', name: 'Destroyer', size: 2 },
];

interface PlacementScreenProps {
  roomState: RoomState | null;
  localGrid: Grid;
  placedShips: string[];
  selectedShip: ShipType | null;
  horizontal: boolean;
  hoverCells: [number, number][];
  hoverValid: boolean;
  selectShip: (ship: ShipType | null) => void;
  hoverCell: (row: number, col: number) => void;
  clearHover: () => void;
  toggleOrientation: () => void;
  placeShip: (row: number, col: number) => void;
  markReady: () => void;
}

export default function PlacementScreen({
  roomState,
  localGrid,
  placedShips,
  selectedShip,
  horizontal,
  hoverCells,
  hoverValid,
  selectShip,
  hoverCell,
  clearHover,
  toggleOrientation,
  placeShip,
  markReady,
}: PlacementScreenProps) {
  const allPlaced = placedShips.length === SHIP_TYPES.length;
  const opponentName = roomState?.opponentName;

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4 gap-6">
      <div className="text-center">
        <h2 className="font-['Orbitron'] text-2xl font-bold text-cyan-400 tracking-wider uppercase">
          Deploy Your Fleet
        </h2>
        {opponentName && (
          <p className="text-slate-500 text-sm mt-1">vs {opponentName}</p>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start justify-center w-full max-w-4xl">
        <div className="flex flex-col items-center gap-4">
          <p className="text-slate-400 text-xs uppercase tracking-widest">
            Place ships on your grid
          </p>

          <GridComponent
            grid={localGrid}
            interactive={!!selectedShip}
            onCellClick={(r, c) => placeShip(r, c)}
            onCellHover={(r, c) => hoverCell(r, c)}
            onCellLeave={clearHover}
            highlightCells={hoverCells}
            highlightValid={hoverValid}
          />

          <div className="flex items-center gap-3">
            <button
              onClick={toggleOrientation}
              className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 border border-slate-600 rounded-lg text-sm font-bold text-white tracking-wider uppercase transition-colors"
            >
              <span>{horizontal ? '↔' : '↕'}</span>
              <span>{horizontal ? 'Horizontal' : 'Vertical'}</span>
            </button>

            {selectedShip && (
              <button
                onClick={() => selectShip(null)}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-lg text-xs text-slate-400 transition-colors"
              >
                Deselect
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-6 w-64">
          <ShipPanel
            ships={SHIP_TYPES}
            placedShips={placedShips}
            selectedShip={selectedShip}
            onSelect={selectShip}
          />

          <button
            onClick={markReady}
            disabled={!allPlaced}
            className={`w-full py-4 font-['Orbitron'] font-bold text-sm tracking-widest uppercase rounded-xl transition-all ${
              allPlaced
                ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-900 shadow-lg shadow-cyan-500/30'
                : 'bg-slate-700 text-slate-500 cursor-not-allowed'
            }`}
          >
            {allPlaced ? 'Ready!' : `${SHIP_TYPES.length - placedShips.length} ships left`}
          </button>

          {roomState?.myReady && (
            <p className="text-center text-yellow-400 text-xs uppercase tracking-widest animate-pulse">
              Waiting for opponent...
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
