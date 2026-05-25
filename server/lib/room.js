const { v4: uuidv4 } = require('uuid');
const { SHIP_TYPES, createEmptyGrid, placeShipsRandomly, buildVisibleGrid } = require('../gameEngine');
const { AI_ID } = require('./constants');

function createAIPlayer() {
  const grid = createEmptyGrid();
  const shipMap = {};
  placeShipsRandomly(grid, shipMap);
  return {
    socketId:    AI_ID,
    name:        'Computer',
    grid,
    shipMap,
    shotMap:     {},
    ready:       true,
    shipsPlaced: SHIP_TYPES.map(s => s.id),
    isAI:        true,
    hitQueue:    [],
  };
}

function buildRoomState(room, forPlayer) {
  const opponent = room.players.find(p => p.socketId !== forPlayer.socketId);
  return {
    phase:         room.phase,
    roomId:        room.id,
    myGrid:        forPlayer.grid,
    opponentGrid:  opponent ? buildVisibleGrid(opponent.grid) : null,
    myReady:       forPlayer.ready,
    opponentReady: opponent?.ready ?? false,
    opponentName:  opponent?.name ?? null,
    isMyTurn:      room.turn === forPlayer.socketId,
    winner:        room.winner,
    myName:        forPlayer.name,
  };
}

function broadcastRoomState(io, room) {
  room.players.forEach(player => {
    io.to(player.socketId).emit('room:state', buildRoomState(room, player));
  });
}

function generateRoomId() {
  return uuidv4().slice(0, 6).toUpperCase();
}

module.exports = { createAIPlayer, buildRoomState, broadcastRoomState, generateRoomId };
