const { getRoom, saveRoom } = require('../db/redis');
const { getAIShot, processShot, checkWin } = require('../gameEngine');
const { AI_ID } = require('./constants');
const { broadcastRoomState } = require('./room');

async function fireAIShot(io, roomId) {
  const room = await getRoom(roomId);
  if (!room || room.phase !== 'battle' || room.turn !== AI_ID) return;

  const ai    = room.players.find(p => p.isAI);
  const human = room.players.find(p => !p.isAI);
  if (!ai || !human) return;

  const [row, col] = getAIShot(human.shotMap, ai.hitQueue);
  const result = processShot(human.grid, human.shipMap, human.shotMap, row, col);
  if (result.result === 'already_shot') {
    setTimeout(() => fireAIShot(io, roomId), 300);
    return;
  }

  if (!room.shots) room.shots = [];
  room.shots.push({ shooterId: AI_ID, row, col, result: result.result, ts: Date.now() });

  if (result.result === 'hit') {
    ai.hitQueue.push([row, col]);
  } else if (result.result === 'sunk' && result.cells) {
    const sunkKeys = new Set(result.cells.map(([r, c]) => `${r},${c}`));
    ai.hitQueue = ai.hitQueue.filter(([r, c]) => !sunkKeys.has(`${r},${c}`));
  }

  if (checkWin(human.grid)) {
    room.phase  = 'done';
    room.winner = AI_ID;
  } else if (result.result === 'miss') {
    room.turn = human.socketId;
  }

  await saveRoom(room);

  io.to(human.socketId).emit('shot:result', {
    shooterId: AI_ID,
    row, col,
    result:    result.result,
    shipId:    result.shipId ?? null,
    sunkCells: result.cells ?? null,
  });

  broadcastRoomState(io, room);

  if (room.phase === 'battle' && room.turn === AI_ID) {
    const delay = 1800 + Math.random() * 1200;
    setTimeout(() => fireAIShot(io, roomId), delay);
  }
}

module.exports = { fireAIShot };
