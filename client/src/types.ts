export type CellValue = 'empty' | 'ship' | 'hit' | 'miss' | 'sunk';
export type Grid = CellValue[][];

export interface ShipType {
  id: string;
  name: string;
  size: number;
}

export interface RoomState {
  phase: string;
  roomId: string;
  myGrid: Grid;
  opponentGrid: Grid | null;
  myReady: boolean;
  opponentReady: boolean;
  opponentName: string | null;
  isMyTurn: boolean;
  winner: string | null;
  myName: string;
}

export interface ShotResult {
  shooterId: string;
  row: number;
  col: number;
  result: 'hit' | 'miss' | 'sunk';
  shipId: string | null;
  sunkCells: [number, number][] | null;
}

export interface LogEntry {
  text: string;
  type: 'hit' | 'miss' | 'sunk' | 'info';
}

export const Phase = {
  Waiting: 'waiting',
  Placement: 'placement',
  Battle: 'battle',
  Done: 'done',
} as const;
export type Phase = typeof Phase[keyof typeof Phase];

export const ShotOutcome = {
  Hit: 'hit',
  Miss: 'miss',
  Sunk: 'sunk',
} as const;
export type ShotOutcome = typeof ShotOutcome[keyof typeof ShotOutcome];
