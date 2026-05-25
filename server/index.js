require('dotenv').config();
const { server, io } = require('./app');
const { waitUntilReady } = require('./db/redis');
const registerHandlers = require('./handlers/socket');

registerHandlers(io);

const PORT = process.env.PORT || 3001;

waitUntilReady()
  .then(() => server.listen(PORT, () => console.log(`Server on :${PORT}`)))
  .catch(err => { console.error('Failed to connect to Redis:', err.message); process.exit(1); });
