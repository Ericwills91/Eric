"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initIO = initIO;
exports.getIO = getIO;
const socket_io_1 = require("socket.io");
let io = null;
function initIO(server) {
    io = new socket_io_1.Server(server, { cors: { origin: '*', methods: ['GET', 'POST'] } });
    io.on('connection', (socket) => {
        const { role, table } = socket.handshake.query;
        if (role)
            socket.join(role);
        if (table)
            socket.join(`table:${table}`);
    });
    return io;
}
function getIO() {
    if (!io)
        throw new Error('Socket.io not initialized');
    return io;
}
//# sourceMappingURL=socket.js.map