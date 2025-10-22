import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import app from './app.js';
import { initSockets } from './sockets/index.js';
import { connectDb } from './config/db.js';

const PORT = process.env.PORT || 4000;

async function start() {
  await connectDb();

  const server = http.createServer(app);
  const io = new SocketIOServer(server, {
    cors: {
      origin: process.env.CLIENT_ORIGIN || '*',
      credentials: true,
    },
  });

  initSockets(io);

  server.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
