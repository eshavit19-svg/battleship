const path = require('path');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { getRoom } = require('./db/redis');
const { IS_PROD } = require('./lib/constants');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json());

app.get('/health', (_, res) => res.json({ ok: true, uptime: process.uptime() }));

app.get('/api/rooms/:roomId/history', async (req, res) => {
  const room = await getRoom(req.params.roomId);
  if (!room) return res.status(404).json({ error: 'Room not found' });
  res.json({ roomId: room.id, phase: room.phase, shots: room.shots ?? [] });
});

if (IS_PROD) {
  const clientDist = path.join(__dirname, 'client/dist');
  app.use(express.static(clientDist));
  app.get('*', (_, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || '*', methods: ['GET', 'POST'] },
});

module.exports = { app, server, io };
