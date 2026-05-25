import type { ShipType, Grid } from '../types';

export function emptyGrid(): Grid {
  return Array.from({ length: 10 }, () => Array(10).fill('empty'));
}

export function getShipCells(
  shipType: ShipType,
  row: number,
  col: number,
  horizontal: boolean
): [number, number][] {
  return Array.from({ length: shipType.size }, (_, i) =>
    horizontal ? [row, col + i] : [row + i, col]
  ) as [number, number][];
}
