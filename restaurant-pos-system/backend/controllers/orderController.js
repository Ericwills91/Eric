const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const Table = require('../models/Table');
const Inventory = require('../models/Inventory');

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private
const getOrders = async (req, res) => {
  try {
    const {
      status,
      table,
      waiter,
      date,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = 1,
      limit = 50
    } = req.query;

    // Build query
    let query = {};

    if (status) {
      query.status = status;
    }

    if (table) {
      query.table = table;
    }

    if (waiter) {
      query.assignedWaiter = waiter;
    }

    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 1);
      query.createdAt = { $gte: startDate, $lt: endDate };
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Execute query with pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const orders = await Order.find(query)
      .populate('table', 'tableNumber location')
      .populate('assignedWaiter', 'firstName lastName username')
      .populate('items.menuItem', 'name price category')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Order.countDocuments(query);

    res.json({
      orders,
      pagination: {
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        total,
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error fetching orders', 
      error: error.message 
    });
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
const getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('table', 'tableNumber location capacity')
      .populate('assignedWaiter', 'firstName lastName username email')
      .populate('items.menuItem', 'name price category description image');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ 
      message: 'Error fetching order', 
      error: error.message 
    });
  }
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Public (for customer tablets)
const createOrder = async (req, res) => {
  try {
    const { tableId, items, customerCount, customerNotes, sessionId } = req.body;

    // Validate table
    const table = await Table.findById(tableId);
    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }

    // Validate menu items and calculate prices
    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const menuItem = await MenuItem.findById(item.menuItem);
      if (!menuItem) {
        return res.status(404).json({ 
          message: `Menu item not found: ${item.menuItem}` 
        });
      }

      if (!menuItem.isAvailable) {
        return res.status(400).json({ 
          message: `Menu item not available: ${menuItem.name}` 
        });
      }

      // Calculate item price with modifiers
      let itemPrice = menuItem.price;
      const modifiers = item.modifiers || [];
      
      for (const modifier of modifiers) {
        itemPrice += modifier.price || 0;
      }

      const orderItem = {
        menuItem: menuItem._id,
        quantity: item.quantity,
        price: itemPrice,
        modifiers,
        specialInstructions: item.specialInstructions || ''
      };

      orderItems.push(orderItem);
      subtotal += itemPrice * item.quantity;
    }

    // Create order
    const order = new Order({
      table: tableId,
      tableNumber: table.tableNumber,
      items: orderItems,
      customerCount: customerCount || 1,
      subtotal,
      customerNotes,
      sessionId,
      assignedWaiter: table.assignedWaiter
    });

    // Calculate totals
    order.calculateTotals();
    await order.save();

    // Populate order for response
    await order.populate([
      { path: 'table', select: 'tableNumber location' },
      { path: 'assignedWaiter', select: 'firstName lastName' },
      { path: 'items.menuItem', select: 'name price category' }
    ]);

    // Update table status
    table.status = 'occupied';
    if (sessionId) {
      table.currentSession = {
        sessionId,
        startTime: new Date(),
        customerCount: customerCount || 1
      };
    }
    await table.save();

    // Emit real-time notifications
    const io = req.app.get('io');
    io.to('waiters').emit('new-order', order);
    io.to('kitchen').emit('new-order', order);

    res.status(201).json(order);
  } catch (error) {
    res.status(400).json({ 
      message: 'Error creating order', 
      error: error.message 
    });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const oldStatus = order.status;
    order.status = status;

    // Update individual item statuses if needed
    if (status === 'preparing') {
      order.items.forEach(item => {
        if (item.status === 'pending') {
          item.status = 'preparing';
        }
      });
    } else if (status === 'ready') {
      order.items.forEach(item => {
        if (item.status === 'preparing') {
          item.status = 'ready';
        }
      });
    } else if (status === 'served') {
      order.items.forEach(item => {
        if (item.status === 'ready') {
          item.status = 'served';
        }
      });
    }

    await order.save();

    // Populate for response
    await order.populate([
      { path: 'table', select: 'tableNumber location' },
      { path: 'assignedWaiter', select: 'firstName lastName' },
      { path: 'items.menuItem', select: 'name price category' }
    ]);

    // Emit real-time updates
    const io = req.app.get('io');
    io.to('waiters').emit('order-update', { order, oldStatus, newStatus: status });
    io.to('kitchen').emit('order-update', { order, oldStatus, newStatus: status });
    io.to(`table-${order.tableNumber}`).emit('order-update', { order, oldStatus, newStatus: status });

    res.json(order);
  } catch (error) {
    res.status(400).json({ 
      message: 'Error updating order status', 
      error: error.message 
    });
  }
};

// @desc    Update order item status
// @route   PUT /api/orders/:id/items/:itemId/status
// @access  Private
const updateOrderItemStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const item = order.items.id(req.params.itemId);
    if (!item) {
      return res.status(404).json({ message: 'Order item not found' });
    }

    const oldStatus = item.status;
    item.status = status;

    // Check if all items are ready to update order status
    const allItemsReady = order.items.every(item => item.status === 'ready');
    const allItemsServed = order.items.every(item => item.status === 'served');

    if (allItemsReady && order.status !== 'ready') {
      order.status = 'ready';
    } else if (allItemsServed && order.status !== 'served') {
      order.status = 'served';
    }

    await order.save();

    // Populate for response
    await order.populate([
      { path: 'table', select: 'tableNumber location' },
      { path: 'items.menuItem', select: 'name price category' }
    ]);

    // Emit real-time updates
    const io = req.app.get('io');
    io.to('waiters').emit('order-item-update', { 
      order, 
      itemId: req.params.itemId, 
      oldStatus, 
      newStatus: status 
    });
    io.to('kitchen').emit('order-item-update', { 
      order, 
      itemId: req.params.itemId, 
      oldStatus, 
      newStatus: status 
    });
    io.to(`table-${order.tableNumber}`).emit('order-item-update', { 
      order, 
      itemId: req.params.itemId, 
      oldStatus, 
      newStatus: status 
    });

    res.json(order);
  } catch (error) {
    res.status(400).json({ 
      message: 'Error updating order item status', 
      error: error.message 
    });
  }
};

// @desc    Get orders by table
// @route   GET /api/orders/table/:tableId
// @access  Public (for customer tablets)
const getOrdersByTable = async (req, res) => {
  try {
    const { tableId } = req.params;
    const { sessionId, status } = req.query;

    let query = { table: tableId };

    if (sessionId) {
      query.sessionId = sessionId;
    }

    if (status) {
      query.status = status;
    }

    const orders = await Order.find(query)
      .populate('items.menuItem', 'name price category image')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({ 
      message: 'Error fetching orders by table', 
      error: error.message 
    });
  }
};

// @desc    Get kitchen orders (for KDS)
// @route   GET /api/orders/kitchen
// @access  Private (Kitchen staff)
const getKitchenOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      status: { $in: ['confirmed', 'preparing'] },
      isActive: true
    })
    .populate('table', 'tableNumber location')
    .populate('items.menuItem', 'name category preparationTime')
    .sort({ 'timestamps.confirmed': 1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({ 
      message: 'Error fetching kitchen orders', 
      error: error.message 
    });
  }
};

// @desc    Cancel order
// @route   DELETE /api/orders/:id
// @access  Private
const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.status === 'served' || order.status === 'paid') {
      return res.status(400).json({ 
        message: 'Cannot cancel order that has been served or paid' 
      });
    }

    order.status = 'cancelled';
    order.isActive = false;
    await order.save();

    // Emit real-time updates
    const io = req.app.get('io');
    io.to('waiters').emit('order-cancelled', order);
    io.to('kitchen').emit('order-cancelled', order);
    io.to(`table-${order.tableNumber}`).emit('order-cancelled', order);

    res.json({ message: 'Order cancelled successfully' });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error cancelling order', 
      error: error.message 
    });
  }
};

module.exports = {
  getOrders,
  getOrder,
  createOrder,
  updateOrderStatus,
  updateOrderItemStatus,
  getOrdersByTable,
  getKitchenOrders,
  cancelOrder
};