const { getRoom, saveRoom, deleteRoom } = require('../db/redis');
const { SHIP_TYPES, createEmptyGrid, placeShip, processShot, checkWin } = require('../gameEngine');
const { AI_ID } = require('../lib/constants');
const { createAIPlayer, broadcastRoomState, generateRoomId } = require('../lib/room');
const { fireAIShot } = require('../lib/ai');

module.exports = function registerHandlers(io) {
  io.on('connection', socket => {
    console.log('connect', socket.id);

    socket.on('room:play-ai', async ({ name }) => {
      const room = {
        id:      generateRoomId(),
        players: [],
        phase:   'placement',
        turn:    null,
        winner:  null,
        shots:   [],
      };
      const human = {
        socketId:    socket.id,
        name:        name || 'Player',
        grid:        createEmptyGrid(),
        shipMap:     {},
        shotMap:     {},
        ready:       false,
        shipsPlaced: [],
      };
      room.players.push(human, createAIPlayer());
      await saveRoom(room);
      socket.join(room.id);
      socket.emit('room:created', { roomId: room.id });
      broadcastRoomState(io, room);
    });

    socket.on('room:create', async ({ name }) => {
      const room = {
        id:      generateRoomId(),
        players: [],
        phase:   'waiting',
        turn:    null,
        winner:  null,
        shots:   [],
      };
      room.players.push({
        socketId:    socket.id,
        name:        name || 'Player 1',
        grid:        createEmptyGrid(),
        shipMap:     {},
        shotMap:     {},
        ready:       false,
        shipsPlaced: [],
      });
      await saveRoom(room);
      socket.join(room.id);
      socket.emit('room:created', { roomId: room.id });
      broadcastRoomState(io, room);
    });

    socket.on('room:join', async ({ roomId, name }) => {
      const room = await getRoom(roomId);
      if (!room)                    { socket.emit('room:error', { message: 'Room not found' }); return; }
      if (room.players.length >= 2) { socket.emit('room:error', { message: 'Room is full' }); return; }
      if (room.phase !== 'waiting') { socket.emit('room:error', { message: 'Game already started' }); return; }

      room.players.push({
        socketId:    socket.id,
        name:        name || 'Player 2',
        grid:        createEmptyGrid(),
        shipMap:     {},
        shotMap:     {},
        ready:       false,
        shipsPlaced: [],
      });
      room.phase = 'placement';
      await saveRoom(room);
      socket.join(roomId);
      broadcastRoomState(io, room);
    });

    socket.on('ship:place', async ({ roomId, shipId, row, col, horizontal }) => {
      const room = await getRoom(roomId);
      if (!room || room.phase !== 'placement') return;

      const player = room.players.find(p => p.socketId === socket.id);
      if (!player || player.ready) return;

      const shipType = SHIP_TYPES.find(s => s.id === shipId);
      if (!shipType) return;

      if (player.shipsPlaced.includes(shipId)) {
        player.grid        = createEmptyGrid();
        player.shipMap     = {};
        player.shipsPlaced = [];
      }

      const ok = placeShip(player.grid, player.shipMap, shipType, row, col, horizontal);
      if (ok) {
        player.shipsPlaced.push(shipId);
        await saveRoom(room);
        socket.emit('ship:placed', { grid: player.grid, placed: player.shipsPlaced });
      } else {
        socket.emit('ship:invalid', { message: 'Invalid placement' });
      }
    });

    socket.on('placement:ready', async ({ roomId }) => {
      const room = await getRoom(roomId);
      if (!room || room.phase !== 'placement') return;

      const player = room.players.find(p => p.socketId === socket.id);
      if (!player) return;

      if (player.shipsPlaced.length !== SHIP_TYPES.length) {
        socket.emit('room:error', { message: 'Place all ships first' });
        return;
      }

      player.ready = true;

      if (room.players.length === 2 && room.players.every(p => p.ready)) {
        room.phase = 'battle';
        room.turn  = room.players[0].socketId;
      }

      await saveRoom(room);
      broadcastRoomState(io, room);
    });

    socket.on('shot:fire', async ({ roomId, row, col }) => {
      const room = await getRoom(roomId);
      if (!room || room.phase !== 'battle') return;
      if (room.turn !== socket.id) return;

      const opponent = room.players.find(p => p.socketId !== socket.id);
      if (!opponent) return;

      const result = processShot(opponent.grid, opponent.shipMap, opponent.shotMap, row, col);
      if (result.result === 'already_shot') return;

      if (!room.shots) room.shots = [];
      room.shots.push({ shooterId: socket.id, row, col, result: result.result, ts: Date.now() });

      if (checkWin(opponent.grid)) {
        room.phase  = 'done';
        room.winner = socket.id;
      } else if (result.result === 'miss') {
        room.turn = opponent.socketId;
      }

      await saveRoom(room);

      io.to(room.id).emit('shot:result', {
        shooterId: socket.id,
        row, col,
        result:    result.result,
        shipId:    result.shipId ?? null,
        sunkCells: result.cells ?? null,
      });

      broadcastRoomState(io, room);

      if (room.phase === 'battle' && room.turn === AI_ID) {
        const delay = 2500 + Math.random() * 1500;
        setTimeout(() => fireAIShot(io, roomId), delay);
      }
    });

    socket.on('game:restart', async ({ roomId }) => {
      const room = await getRoom(roomId);
      if (!room || room.phase !== 'done') return;

      room.phase   = 'placement';
      room.winner  = null;
      room.turn    = null;
      room.shots   = [];
      room.players = room.players.map(p =>
        p.isAI
          ? createAIPlayer()
          : { ...p, grid: createEmptyGrid(), shipMap: {}, shotMap: {}, ready: false, shipsPlaced: [] }
      );

      await saveRoom(room);
      broadcastRoomState(io, room);
    });

    socket.on('disconnect', async () => {
      console.log('disconnect', socket.id);
      setTimeout(async () => {
        for (const [roomId] of io.sockets.adapter.rooms) {
          if (roomId === socket.id) continue;
          const room = await getRoom(roomId);
          if (!room) continue;
          const idx = room.players.findIndex(p => p.socketId === socket.id);
          if (idx === -1) continue;

          if (room.phase !== 'done') {
            room.phase  = 'done';
            room.winner = room.players.find((_, i) => i !== idx)?.socketId ?? null;
            await saveRoom(room);
            broadcastRoomState(io, room);
          }

          room.players.splice(idx, 1);
          if (room.players.length === 0) {
            await deleteRoom(roomId);
          } else {
            await saveRoom(room);
          }
          break;
        }
      }, 8000);
    });
  });
};
