const SHIP_TYPES = [
  { id: 'carrier',    name: 'Carrier',    size: 5 },
  { id: 'battleship', name: 'Battleship', size: 4 },
  { id: 'cruiser',    name: 'Cruiser',    size: 3 },
  { id: 'submarine',  name: 'Submarine',  size: 3 },
  { id: 'destroyer',  name: 'Destroyer',  size: 2 },
];

function createEmptyGrid() {
  const grid = [];
  for (let r = 0; r < 10; r++) {
    grid.push(new Array(10).fill('empty'));
  }
  return grid;
}

function placeShip(grid, shipMap, shipType, row, col, horizontal) {
  const cells = [];
  for (let i = 0; i < shipType.size; i++) {
    const r = horizontal ? row : row + i;
    const c = horizontal ? col + i : col;
    if (r < 0 || r >= 10 || c < 0 || c >= 10) return false;
    if (grid[r][c] === 'ship') return false;
    cells.push([r, c]);
  }
  for (const [r, c] of cells) {
    grid[r][c] = 'ship';
  }
  shipMap[shipType.id] = { cells };
  return true;
}

function placeShipsRandomly(grid, shipMap) {
  for (const shipType of SHIP_TYPES) {
    let placed = false;
    while (!placed) {
      const horizontal = Math.random() < 0.5;
      const maxRow = horizontal ? 9 : 10 - shipType.size;
      const maxCol = horizontal ? 10 - shipType.size : 9;
      const row = Math.floor(Math.random() * (maxRow + 1));
      const col = Math.floor(Math.random() * (maxCol + 1));
      placed = placeShip(grid, shipMap, shipType, row, col, horizontal);
    }
  }
}

function processShot(grid, shipMap, shotMap, row, col) {
  const key = `${row},${col}`;
  if (shotMap[key]) return { result: 'already_shot' };
  shotMap[key] = true;
  const cell = grid[row][col];
  if (cell === 'empty' || cell === 'miss') {
    grid[row][col] = 'miss';
    return { result: 'miss' };
  }
  if (cell === 'ship') {
    grid[row][col] = 'hit';
    let hitShipId = null;
    for (const [shipId, ship] of Object.entries(shipMap)) {
      if (ship.cells.some(([r, c]) => r === row && c === col)) {
        hitShipId = shipId;
        break;
      }
    }
    if (hitShipId === null) return { result: 'hit', shipId: null };
    const ship = shipMap[hitShipId];
    const sunk = ship.cells.every(([r, c]) => grid[r][c] === 'hit' || grid[r][c] === 'sunk');
    if (sunk) {
      for (const [r, c] of ship.cells) {
        grid[r][c] = 'sunk';
      }
      return { result: 'sunk', shipId: hitShipId, cells: ship.cells };
    }
    return { result: 'hit', shipId: hitShipId };
  }
  return { result: 'miss' };
}

function checkWin(grid) {
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 10; c++) {
      if (grid[r][c] === 'ship') return false;
    }
  }
  return true;
}

function buildVisibleGrid(grid) {
  const visible = [];
  for (let r = 0; r < 10; r++) {
    visible.push(grid[r].map(cell => cell === 'ship' ? 'empty' : cell));
  }
  return visible;
}

function getAIShot(shotMap, hitQueue) {
  const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  if (hitQueue.length > 0) {
    for (const [hr, hc] of hitQueue) {
      for (const [dr, dc] of directions) {
        const nr = hr + dr;
        const nc = hc + dc;
        if (nr >= 0 && nr < 10 && nc >= 0 && nc < 10 && !shotMap[`${nr},${nc}`]) {
          return [nr, nc];
        }
      }
    }
  }
  const checkerboard = [];
  const fallback = [];
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 10; c++) {
      if (!shotMap[`${r},${c}`]) {
        if ((r + c) % 2 === 0) checkerboard.push([r, c]);
        else fallback.push([r, c]);
      }
    }
  }
  if (checkerboard.length > 0) {
    return checkerboard[Math.floor(Math.random() * checkerboard.length)];
  }
  return fallback[Math.floor(Math.random() * fallback.length)];
}

module.exports = {
  SHIP_TYPES,
  createEmptyGrid,
  placeShip,
  placeShipsRandomly,
  processShot,
  checkWin,
  buildVisibleGrid,
  getAIShot,
};
