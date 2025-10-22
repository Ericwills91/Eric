require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { createServer } = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/database');
const errorHandler = require('./middleware/errorHandler');

// Import routes
const authRoutes = require('./routes/authRoutes');
const menuRoutes = require('./routes/menuRoutes');
const orderRoutes = require('./routes/orderRoutes');
const tableRoutes = require('./routes/tableRoutes');

// Initialize express app
const app = express();

// Create HTTP server
const httpServer = createServer(app);

// Initialize Socket.io
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true
  }
});

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Make io accessible to routes
app.set('io', io);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/tables', tableRoutes);

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Restaurant POS API is running',
    timestamp: new Date().toISOString()
  });
});

// Error handler middleware
app.use(errorHandler);

// Socket.io real-time communication
io.on('connection', (socket) => {
  console.log(`✅ Client connected: ${socket.id}`);

  // Join specific rooms
  socket.on('join-room', (room) => {
    socket.join(room);
    console.log(`📍 Socket ${socket.id} joined room: ${room}`);
  });

  // Leave room
  socket.on('leave-room', (room) => {
    socket.leave(room);
    console.log(`📍 Socket ${socket.id} left room: ${room}`);
  });

  // New order notification
  socket.on('new-order', (order) => {
    console.log('🍽️ New order received:', order.orderNumber);
    
    // Notify kitchen
    io.to('kitchen').emit('order-created', order);
    
    // Notify waiter dashboard
    io.to('waiter-dashboard').emit('order-created', order);
    
    // Notify specific table
    io.to(`table-${order.tableNumber}`).emit('order-confirmed', order);
  });

  // Order status update
  socket.on('update-order-status', (data) => {
    const { orderId, status, orderNumber, tableNumber } = data;
    console.log(`📝 Order ${orderNumber} status updated to: ${status}`);
    
    // Notify all relevant parties
    io.to('kitchen').emit('order-status-updated', data);
    io.to('waiter-dashboard').emit('order-status-updated', data);
    io.to(`table-${tableNumber}`).emit('order-status-updated', data);
  });

  // Order item status update
  socket.on('update-item-status', (data) => {
    const { orderId, itemId, status, orderNumber, tableNumber } = data;
    console.log(`📝 Order ${orderNumber} item status updated to: ${status}`);
    
    // Notify all relevant parties
    io.to('kitchen').emit('item-status-updated', data);
    io.to('waiter-dashboard').emit('item-status-updated', data);
    io.to(`table-${tableNumber}`).emit('item-status-updated', data);
  });

  // Assistance request
  socket.on('request-assistance', (data) => {
    const { tableNumber, orderId } = data;
    console.log(`🔔 Table ${tableNumber} requested assistance`);
    
    // Notify waiter dashboard
    io.to('waiter-dashboard').emit('assistance-requested', {
      tableNumber,
      orderId,
      timestamp: new Date()
    });
  });

  // Bill request
  socket.on('request-bill', (data) => {
    const { tableNumber, orderId } = data;
    console.log(`💰 Table ${tableNumber} requested bill`);
    
    // Notify waiter dashboard and cashier
    io.to('waiter-dashboard').emit('bill-requested', {
      tableNumber,
      orderId,
      timestamp: new Date()
    });
    io.to('cashier').emit('bill-requested', {
      tableNumber,
      orderId,
      timestamp: new Date()
    });
  });

  // Menu item availability update
  socket.on('update-menu-availability', (data) => {
    const { itemId, itemName, isAvailable } = data;
    console.log(`📋 Menu item ${itemName} availability: ${isAvailable}`);
    
    // Notify all tablets
    io.emit('menu-availability-updated', data);
  });

  // Table status update
  socket.on('update-table-status', (data) => {
    const { tableId, tableNumber, status } = data;
    console.log(`🪑 Table ${tableNumber} status: ${status}`);
    
    // Notify waiter dashboard
    io.to('waiter-dashboard').emit('table-status-updated', data);
  });

  // Low stock alert
  socket.on('low-stock-alert', (data) => {
    const { itemName, currentStock } = data;
    console.log(`⚠️ Low stock alert: ${itemName} (${currentStock} remaining)`);
    
    // Notify admin and waiters
    io.to('waiter-dashboard').emit('low-stock-alert', data);
  });

  // Disconnect
  socket.on('disconnect', () => {
    console.log(`❌ Client disconnected: ${socket.id}`);
  });
});

// Start server
const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════════════╗
  ║   🍽️  Restaurant POS API Server Started    ║
  ║                                              ║
  ║   Server: http://localhost:${PORT}            ║
  ║   Environment: ${process.env.NODE_ENV || 'development'}                    ║
  ║   Socket.io: ✅ Enabled                      ║
  ╚══════════════════════════════════════════════╝
  `);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error(`❌ Error: ${err.message}`);
  httpServer.close(() => process.exit(1));
});

module.exports = { app, io };
