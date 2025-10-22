let ioRef = null;

export function initSockets(io) {
  ioRef = io;
  io.on('connection', (socket) => {
    // Namespaces/rooms per role or table
    socket.on('join:table', (tableId) => socket.join(`table:${tableId}`));
    socket.on('join:role', (role) => socket.join(`role:${role}`));

    socket.on('disconnect', () => {});
  });
}

export function emitToRole(role, event, payload) {
  if (!ioRef) return;
  ioRef.to(`role:${role}`).emit(event, payload);
}

export function emitToTable(tableId, event, payload) {
  if (!ioRef) return;
  ioRef.to(`table:${tableId}`).emit(event, payload);
}
