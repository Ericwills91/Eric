import { Server as SocketIOServer } from 'socket.io';

let io: SocketIOServer | null = null;

export function initIO(server: any) {
  io = new SocketIOServer(server, { cors: { origin: '*', methods: ['GET', 'POST'] } });
  io.on('connection', (socket) => {
    const { role, table } = socket.handshake.query as { role?: string; table?: string };
    if (role) socket.join(role);
    if (table) socket.join(`table:${table}`);
  });
  return io;
}

export function getIO(): SocketIOServer {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
}
