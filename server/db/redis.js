const Redis = require('ioredis');

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';
console.log('Connecting to Redis:', REDIS_URL.replace(/:([^:@]+)@/, ':***@'));

const redis = new Redis(REDIS_URL, {
  maxRetriesPerRequest: null,
  enableReadyCheck: true,
  retryStrategy: times => Math.min(times * 200, 5000),
});

redis.on('error',   err => console.error('Redis error:', err.message));
redis.on('connect', ()  => console.log('Redis connected'));
redis.on('ready',   ()  => console.log('Redis ready'));

const ROOM_TTL_SECONDS = 60 * 60 * 2;

async function getRoom(id) {
  const data = await redis.get(`room:${id}`);
  return data ? JSON.parse(data) : null;
}

async function saveRoom(room) {
  await redis.setex(`room:${room.id}`, ROOM_TTL_SECONDS, JSON.stringify(room));
}

async function deleteRoom(id) {
  await redis.del(`room:${id}`);
}

function waitUntilReady(timeoutMs = 10000) {
  return new Promise((resolve, reject) => {
    if (redis.status === 'ready') { resolve(); return; }
    const t = setTimeout(() => reject(new Error(`Redis not ready after ${timeoutMs}ms`)), timeoutMs);
    redis.once('ready', () => { clearTimeout(t); resolve(); });
    redis.once('error', err => { clearTimeout(t); reject(err); });
  });
}

module.exports = { getRoom, saveRoom, deleteRoom, waitUntilReady };
