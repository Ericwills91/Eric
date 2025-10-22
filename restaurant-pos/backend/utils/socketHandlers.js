const Order = require('../models/Order');
const Table = require('../models/Table');
const MenuItem = require('../models/MenuItem');

const handleSocketConnection = (io) => {
  io.on('connection', (socket) => {
    console.log(`Client connected: ${socket.id}`);

    // Join specific rooms
    socket.on('join-table', (tableNumber) => {
      socket.join(`table-${tableNumber}`);
      console.log(`Socket ${socket.id} joined table-${tableNumber}`);
    });

    socket.on('join-kitchen', () => {
      socket.join('kitchen');
      console.log(`Socket ${socket.id} joined kitchen`);
    });

    socket.on('join-waiter', (waiterId) => {
      socket.join('waiter');
      if (waiterId) {
        socket.join(`waiter-${waiterId}`);
      }
      console.log(`Socket ${socket.id} joined waiter dashboard`);
    });

    socket.on('join-admin', () => {
      socket.join('admin');
      console.log(`Socket ${socket.id} joined admin dashboard`);
    });

    // Order status updates
    socket.on('update-order-status', async (data) => {
      try {
        const { orderId, status, itemStatuses } = data;
        
        const order = await Order.findById(orderId)
          .populate('table', 'tableNumber')
          .populate('items.menuItem', 'name');

        if (!order) {
          socket.emit('error', { message: 'Order not found' });
          return;
        }

        // Update individual item statuses
        if (itemStatuses && Array.isArray(itemStatuses)) {
          itemStatuses.forEach(itemStatus => {
            const item = order.items.id(itemStatus.itemId);
            if (item) {
              item.status = itemStatus.status;
            }
          });
        }

        // Update overall order status
        if (status) {
          order.status = status;
        }

        await order.save();

        // Emit updates to relevant rooms
        const updateData = {
          orderId,
          status: order.status,
          items: order.items,
          tableNumber: order.table.tableNumber
        };

        // Notify table
        io.to(`table-${order.table.tableNumber}`).emit('order-status-updated', updateData);
        
        // Notify kitchen
        io.to('kitchen').emit('kitchen-order-updated', updateData);
        
        // Notify waiters
        io.to('waiter').emit('waiter-order-updated', updateData);
        
        // Notify admin
        io.to('admin').emit('admin-order-updated', updateData);

        socket.emit('order-status-update-success', updateData);
      } catch (error) {
        console.error('Socket order status update error:', error);
        socket.emit('error', { message: 'Failed to update order status' });
      }
    });

    // Table status updates
    socket.on('update-table-status', async (data) => {
      try {
        const { tableNumber, status } = data;
        
        const table = await Table.findOneAndUpdate(
          { tableNumber, isActive: true },
          { status },
          { new: true }
        ).populate('assignedWaiter', 'firstName lastName');

        if (!table) {
          socket.emit('error', { message: 'Table not found' });
          return;
        }

        const updateData = {
          tableNumber,
          status,
          table
        };

        // Notify all connected clients about table status change
        io.emit('table-status-updated', updateData);
        
        socket.emit('table-status-update-success', updateData);
      } catch (error) {
        console.error('Socket table status update error:', error);
        socket.emit('error', { message: 'Failed to update table status' });
      }
    });

    // Menu item availability updates
    socket.on('update-menu-availability', async (data) => {
      try {
        const { menuItemId, isAvailable } = data;
        
        const menuItem = await MenuItem.findByIdAndUpdate(
          menuItemId,
          { isAvailable },
          { new: true }
        );

        if (!menuItem) {
          socket.emit('error', { message: 'Menu item not found' });
          return;
        }

        const updateData = {
          menuItemId,
          isAvailable,
          menuItem
        };

        // Notify all clients about menu availability change
        io.emit('menu-item-availability-updated', updateData);
        
        socket.emit('menu-availability-update-success', updateData);
      } catch (error) {
        console.error('Socket menu availability update error:', error);
        socket.emit('error', { message: 'Failed to update menu availability' });
      }
    });

    // Customer assistance requests
    socket.on('request-assistance', async (data) => {
      try {
        const { tableNumber, requestType, message } = data;
        
        const table = await Table.findOne({ 
          tableNumber, 
          isActive: true 
        }).populate('assignedWaiter', 'firstName lastName');

        if (!table) {
          socket.emit('error', { message: 'Table not found' });
          return;
        }

        const assistanceRequest = {
          tableNumber,
          requestType, // 'waiter', 'bill', 'complaint', 'other'
          message,
          timestamp: new Date(),
          table
        };

        // Notify waiters and admin
        io.to('waiter').emit('assistance-request', assistanceRequest);
        io.to('admin').emit('assistance-request', assistanceRequest);
        
        // Notify specific waiter if assigned
        if (table.assignedWaiter) {
          io.to(`waiter-${table.assignedWaiter._id}`).emit('priority-assistance-request', assistanceRequest);
        }

        socket.emit('assistance-request-sent', { 
          message: 'Assistance request sent successfully' 
        });
      } catch (error) {
        console.error('Socket assistance request error:', error);
        socket.emit('error', { message: 'Failed to send assistance request' });
      }
    });

    // Kitchen notifications
    socket.on('kitchen-item-ready', async (data) => {
      try {
        const { orderId, itemId } = data;
        
        const order = await Order.findById(orderId)
          .populate('table', 'tableNumber')
          .populate('items.menuItem', 'name');

        if (!order) {
          socket.emit('error', { message: 'Order not found' });
          return;
        }

        const item = order.items.id(itemId);
        if (item) {
          item.status = 'ready';
          await order.save();

          // Check if all items are ready
          const allItemsReady = order.items.every(item => item.status === 'ready');
          if (allItemsReady && order.status !== 'ready') {
            order.status = 'ready';
            await order.save();
          }

          const updateData = {
            orderId,
            itemId,
            allItemsReady,
            orderStatus: order.status,
            tableNumber: order.table.tableNumber
          };

          // Notify waiters
          io.to('waiter').emit('kitchen-item-ready', updateData);
          
          // Notify table
          io.to(`table-${order.table.tableNumber}`).emit('item-ready', updateData);

          socket.emit('kitchen-item-ready-success', updateData);
        }
      } catch (error) {
        console.error('Socket kitchen item ready error:', error);
        socket.emit('error', { message: 'Failed to mark item as ready' });
      }
    });

    // Real-time notifications
    socket.on('send-notification', (data) => {
      const { type, target, message, data: notificationData } = data;
      
      switch (target) {
        case 'all':
          io.emit(type, { message, data: notificationData });
          break;
        case 'kitchen':
          io.to('kitchen').emit(type, { message, data: notificationData });
          break;
        case 'waiter':
          io.to('waiter').emit(type, { message, data: notificationData });
          break;
        case 'admin':
          io.to('admin').emit(type, { message, data: notificationData });
          break;
        default:
          io.to(target).emit(type, { message, data: notificationData });
      }
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`Client disconnected: ${socket.id}`);
    });

    // Error handling
    socket.on('error', (error) => {
      console.error(`Socket error from ${socket.id}:`, error);
    });
  });
};

// Utility functions for emitting events
const emitOrderUpdate = (io, order, eventType = 'order-updated') => {
  const updateData = {
    orderId: order._id,
    status: order.status,
    items: order.items,
    tableNumber: order.table?.tableNumber
  };

  io.emit(eventType, updateData);
  
  if (order.table?.tableNumber) {
    io.to(`table-${order.table.tableNumber}`).emit('order-update', updateData);
  }
  
  io.to('kitchen').emit('kitchen-order-update', updateData);
  io.to('waiter').emit('waiter-order-update', updateData);
  io.to('admin').emit('admin-order-update', updateData);
};

const emitTableUpdate = (io, table, eventType = 'table-updated') => {
  const updateData = {
    tableNumber: table.tableNumber,
    status: table.status,
    table
  };

  io.emit(eventType, updateData);
};

const emitInventoryAlert = (io, item, alertType) => {
  const alertData = {
    itemId: item._id,
    name: item.name,
    currentStock: item.currentStock,
    minimumStock: item.minimumStock,
    alertType
  };

  io.to('admin').emit('inventory-alert', alertData);
  io.to('waiter').emit('inventory-alert', alertData);
};

module.exports = {
  handleSocketConnection,
  emitOrderUpdate,
  emitTableUpdate,
  emitInventoryAlert
};