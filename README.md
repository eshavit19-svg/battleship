# ⚓ Battleship

Real-time multiplayer Battleship game with a vs-Computer AI mode. Deployed on Railway with Redis-backed room persistence.

**Live:** https://battleship-production-a3cb.up.railway.app

---

## Tech Stack

| Layer | Technology | Version |
|---|---|---|
| Client | React + Vite | React 18.2, Vite 4.3 |
| Language | TypeScript | 5.0 |
| Styling | Tailwind CSS | 3.3 |
| Real-time | Socket.IO | 4.6 (client + server) |
| Server | Node.js + Express | Node 20, Express 4.18 |
| Database | Redis (ioredis) | Redis 7, ioredis 5.3 |
| Container | Docker multi-stage | node:20-alpine |
| Deployment | Railway | Dockerfile builder |

---

## Architecture

```
┌──────────────────────────────────────────┐
│              BROWSER (React)             │
│                                          │
│  Lobby → Placement → Battle → GameOver   │
│     └──────── useGame (useReducer) ───┘  │
│              socket.io-client            │
└─────────────────┬────────────────────────┘
                  │  WebSocket + HTTP /api/*
┌─────────────────▼────────────────────────┐
│         EXPRESS SERVER (Node.js)         │
│                                          │
│  app.js         Express + Socket.IO      │
│  handlers/      8 socket event handlers  │
│  lib/room.js    room helpers             │
│  lib/ai.js      AI shot logic            │
│  gameEngine.js  pure game rules          │
└─────────────────┬────────────────────────┘
                  │  ioredis (TCP)
┌─────────────────▼────────────────────────┐
│                 REDIS                    │
│   room:{id}  →  JSON  (TTL: 2 hours)     │
└──────────────────────────────────────────┘
```

---

## Features

- **Multiplayer** — create a room, share the code, play a friend online
- **vs Computer** — AI uses a hunt/target + checkerboard algorithm
- **Ship placement** — drag-and-drop style grid placement with orientation toggle
- **Real-time battle** — Socket.IO keeps both players in sync instantly
- **Shot history** — REST endpoint (`/api/rooms/:id/history`) + live panel
- **Disconnect handling** — 8-second grace period before opponent wins
- **Rematch** — restart from the game-over screen without leaving the room

---

## Local Development

### With Docker (recommended)

```bash
docker compose up
# → http://localhost:3001
```

### Without Docker

```bash
# Terminal 1 — Redis
redis-server

# Terminal 2 — Server
cd server
cp .env.example .env
npm install
npm run dev

# Terminal 3 — Client
cd client
npm install
npm run dev
# → http://localhost:5173
```

---

## Environment Variables

### Server (`server/.env`)

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3001` | HTTP port the server listens on |
| `REDIS_URL` | `redis://localhost:6379` | Redis connection string |
| `NODE_ENV` | `development` | Set to `production` to serve client dist |
| `CLIENT_URL` | `*` | CORS allowed origin |

### Client (`client/.env`)

| Variable | Default | Description |
|---|---|---|
| `VITE_SERVER_URL` | _(same origin)_ | Override socket server URL |

---

## Deployment (Railway)

```bash
# 1. Install Railway CLI
npm install -g @railway/cli

# 2. Login and link project
railway login
railway init

# 3. Provision Redis addon
railway add --database redis

# 4. Set environment variables
railway variables set REDIS_URL="redis://..." NODE_ENV="production"

# 5. Deploy
railway up
```

Railway reads `railway.json` — Dockerfile builder, `/health` healthcheck, 3 restart retries on failure.

---

## Socket Event Reference

### Client → Server

| Event | Payload | Description |
|---|---|---|
| `room:create` | `{ name }` | Create a new multiplayer room |
| `room:play-ai` | `{ name }` | Start a vs-Computer game |
| `room:join` | `{ roomId, name }` | Join an existing room by code |
| `ship:place` | `{ roomId, shipId, row, col, horizontal }` | Place a ship on your grid |
| `placement:ready` | `{ roomId }` | Mark yourself ready to battle |
| `shot:fire` | `{ roomId, row, col }` | Fire at opponent's grid |
| `game:restart` | `{ roomId }` | Request rematch after game over |

### Server → Client

| Event | Payload | Description |
|---|---|---|
| `room:created` | `{ roomId }` | Confirmation after room creation |
| `room:state` | `RoomState` | Full game state pushed after every mutation |
| `ship:placed` | `{ grid, placed }` | Your updated grid after ship placement |
| `ship:invalid` | `{ message }` | Placement rejected (out of bounds / overlap) |
| `room:error` | `{ message }` | Room not found, full, or already started |
| `shot:result` | `{ shooterId, row, col, result, shipId, sunkCells }` | Result of a shot |

---

## AI Algorithm

The computer opponent uses a two-phase strategy:

**Phase 1 — Hunt (checkerboard):**
Only fires at cells where `(row + col) % 2 === 0`. This covers every ship of size ≥ 2 using just 50 of the 100 cells, making the hunt phase maximally efficient.

**Phase 2 — Target (hit queue):**
On a hit, the cell is pushed to a `hitQueue`. The AI then tries adjacent cells (N/S/E/W) until the ship sinks. On sink, those coordinates are removed from the queue. Falls back to hunt when the queue is empty.

Response delay is randomised (1.8–4s) to feel human.

---

## Project Structure

```
battleship/
├── client/
│   ├── src/
│   │   ├── App.tsx                  # render map router — zero logic
│   │   ├── hooks/useGame.ts         # useReducer state machine + socket
│   │   ├── types.ts                 # shared TypeScript types + Phase/ShotOutcome consts
│   │   ├── lib/
│   │   │   ├── events.ts            # ServerEvents / ClientEvents socket name consts
│   │   │   └── gameUtils.ts         # emptyGrid, getShipCells
│   │   └── components/
│   │       ├── Grid.tsx             # reusable 10×10 grid
│   │       ├── HistoryPanel.tsx     # REST-polled shot history
│   │       ├── placement/ShipPanel.tsx
│   │       └── screens/             # LobbyScreen, WaitingScreen, PlacementScreen,
│   │                                #   BattleScreen, GameOverScreen
│   ├── index.html
│   ├── vite.config.ts
│   └── tsconfig.json
├── server/
│   ├── index.js                     # startup — 12 lines
│   ├── app.js                       # Express + Socket.IO creation
│   ├── gameEngine.js                # pure game logic (no I/O)
│   ├── handlers/socket.js           # all 8 socket event handlers
│   ├── lib/
│   │   ├── ai.js                    # fireAIShot(io, roomId)
│   │   ├── room.js                  # room helpers
│   │   └── constants.js             # AI_ID, IS_PROD
│   └── db/redis.js                  # getRoom / saveRoom / deleteRoom
├── Dockerfile                       # multi-stage: client build → server image
├── docker-compose.yml
└── railway.json
```

---

## Multi-Agent Build

This project was built using **Claude Code's multi-agent system**. Three independent Claude agents ran in parallel, each owning a non-overlapping slice of the codebase:

| Agent | Role | Output |
|---|---|---|
| **Orchestrator** | Coordinates, reviews, fixes defects | — |
| **Agent A** | Test Engineer | `server/__tests__/gameEngine.test.js` — 59 tests |
| **Agent B** | Feature Dev | `/api/history` endpoint + `HistoryPanel.tsx` |
| **Agent C** | Technical Writer | This README |

Each agent received a self-contained brief (file paths, interfaces, constraints) and ran concurrently without shared memory. The orchestrator reviewed every output before merging — catching and fixing a syntax error in Agent A's test file before reporting success.

> Pattern used: **parallel execution + human-in-the-loop review** (Claude Code Sub-Agents docs)
