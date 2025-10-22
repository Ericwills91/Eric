const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const Table = require('../models/Table');

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private
exports.getOrders = async (req, res) => {
  try {
    const { status, table, date } = req.query;
    let query = {};

    if (status) {
      query.status = status;
    }

    if (table) {
      query.tableNumber = table;
    }

    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      
      query.createdAt = {
        $gte: startDate,
        $lte: endDate
      };
    }

    const orders = await Order.find(query)
      .populate('table')
      .populate('assignedWaiter', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('table')
      .populate('assignedWaiter', 'name email');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.status(200).json({
      success: true,
      order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Public
exports.createOrder = async (req, res) => {
  try {
    const { tableId, items, customerNotes } = req.body;

    // Verify table exists
    const table = await Table.findById(tableId);
    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Table not found'
      });
    }

    // Calculate order totals
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const menuItem = await MenuItem.findById(item.menuItem);
      
      if (!menuItem) {
        return res.status(404).json({
          success: false,
          message: `Menu item ${item.menuItem} not found`
        });
      }

      if (!menuItem.isAvailable) {
        return res.status(400).json({
          success: false,
          message: `${menuItem.name} is currently unavailable`
        });
      }

      const itemTotal = menuItem.price * item.quantity;
      subtotal += itemTotal;

      orderItems.push({
        menuItem: menuItem._id,
        name: menuItem.name,
        quantity: item.quantity,
        price: menuItem.price,
        specialInstructions: item.specialInstructions || '',
        modifiers: item.modifiers || [],
        status: 'pending'
      });

      // Deduct from inventory
      if (menuItem.inventoryCount > 0) {
        menuItem.inventoryCount -= item.quantity;
        await menuItem.save();
      }
    }

    const tax = subtotal * 0.1; // 10% tax
    const total = subtotal + tax;

    // Create order
    const order = await Order.create({
      table: tableId,
      tableNumber: table.tableNumber,
      items: orderItems,
      subtotal,
      tax,
      total,
      customerNotes,
      assignedWaiter: table.assignedWaiter,
      status: 'received'
    });

    // Update table status
    table.status = 'occupied';
    await table.save();

    // Populate the order before sending response
    const populatedOrder = await Order.findById(order._id)
      .populate('table')
      .populate('assignedWaiter', 'name email');

    res.status(201).json({
      success: true,
      order: populatedOrder
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).populate('table').populate('assignedWaiter', 'name email');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.status(200).json({
      success: true,
      order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update order item status
// @route   PUT /api/orders/:id/items/:itemId/status
// @access  Private
exports.updateOrderItemStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { id, itemId } = req.params;

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    const item = order.items.id(itemId);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Order item not found'
      });
    }

    item.status = status;

    // Check if all items are ready
    const allReady = order.items.every(i => i.status === 'ready' || i.status === 'served');
    if (allReady && order.status !== 'served') {
      order.status = 'ready';
    }

    await order.save();

    const populatedOrder = await Order.findById(id)
      .populate('table')
      .populate('assignedWaiter', 'name email');

    res.status(200).json({
      success: true,
      order: populatedOrder
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Request assistance
// @route   PATCH /api/orders/:id/assistance
// @access  Public
exports.requestAssistance = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { assistanceRequested: true },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.status(200).json({
      success: true,
      order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Request bill
// @route   PATCH /api/orders/:id/bill
// @access  Public
exports.requestBill = async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { billRequested: true },
      { new: true }
    ).populate('table').populate('assignedWaiter', 'name email');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.status(200).json({
      success: true,
      order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Complete order and process payment
// @route   PUT /api/orders/:id/complete
// @access  Private
exports.completeOrder = async (req, res) => {
  try {
    const { paymentMethod } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    order.status = 'completed';
    order.paymentStatus = 'paid';
    order.paymentMethod = paymentMethod;
    order.completedAt = Date.now();

    await order.save();

    // Free up the table
    const table = await Table.findById(order.table);
    if (table) {
      table.status = 'available';
      table.currentSession = null;
      await table.save();
    }

    const populatedOrder = await Order.findById(order._id)
      .populate('table')
      .populate('assignedWaiter', 'name email');

    res.status(200).json({
      success: true,
      order: populatedOrder
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get order statistics
// @route   GET /api/orders/stats/summary
// @access  Private
exports.getOrderStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayOrders = await Order.find({ createdAt: { $gte: today } });
    const totalOrders = todayOrders.length;
    const totalRevenue = todayOrders.reduce((sum, order) => sum + order.total, 0);
    const activeOrders = await Order.countDocuments({ 
      status: { $in: ['received', 'cooking', 'ready'] } 
    });

    res.status(200).json({
      success: true,
      stats: {
        totalOrders,
        totalRevenue,
        activeOrders,
        averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
