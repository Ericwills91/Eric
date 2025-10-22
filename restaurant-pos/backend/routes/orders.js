const express = require('express');
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const Table = require('../models/Table');
const { auth, authorize, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/orders
// @desc    Create new order
// @access  Public (with session validation)
router.post('/', optionalAuth, async (req, res) => {
  try {
    const { 
      tableNumber, 
      sessionId, 
      items, 
      customerCount = 1,
      specialInstructions 
    } = req.body;

    // Validate table and session
    const table = await Table.findOne({ 
      tableNumber,
      'currentSession.sessionId': sessionId,
      isActive: true 
    });

    if (!table) {
      return res.status(400).json({ 
        message: 'Invalid table or session' 
      });
    }

    // Validate and process order items
    const processedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const menuItem = await MenuItem.findById(item.menuItemId);
      if (!menuItem) {
        return res.status(400).json({ 
          message: `Menu item not found: ${item.menuItemId}` 
        });
      }

      if (!menuItem.isAvailable) {
        return res.status(400).json({ 
          message: `Menu item not available: ${menuItem.name}` 
        });
      }

      let itemPrice = menuItem.discountedPrice;
      const processedModifiers = [];

      // Process modifiers
      if (item.modifiers && item.modifiers.length > 0) {
        for (const modifier of item.modifiers) {
          const menuModifier = menuItem.modifiers.find(m => m.name === modifier.name);
          if (menuModifier) {
            const selectedOptions = [];
            let modifierPrice = 0;

            for (const selectedOption of modifier.selectedOptions) {
              const option = menuModifier.options.find(o => o.name === selectedOption);
              if (option) {
                selectedOptions.push({
                  name: option.name,
                  price: option.price
                });
                modifierPrice += option.price;
              }
            }

            processedModifiers.push({
              name: modifier.name,
              selectedOptions
            });
            itemPrice += modifierPrice;
          }
        }
      }

      const orderItem = {
        menuItem: menuItem._id,
        quantity: item.quantity,
        price: itemPrice,
        modifiers: processedModifiers,
        specialInstructions: item.specialInstructions || ''
      };

      processedItems.push(orderItem);
      subtotal += itemPrice * item.quantity;

      // Update menu item popularity
      menuItem.popularity += item.quantity;
      await menuItem.save();
    }

    // Calculate tax and total
    const taxRate = 0.1; // 10% tax
    const tax = subtotal * taxRate;
    const total = subtotal + tax;

    // Create order
    const order = new Order({
      table: table._id,
      sessionId,
      items: processedItems,
      customerCount,
      subtotal,
      tax,
      total,
      assignedWaiter: table.assignedWaiter,
      kitchenNotes: specialInstructions
    });

    // Calculate estimated time
    order.calculateEstimatedTime();
    
    await order.save();
    await order.populate([
      { path: 'table', select: 'tableNumber capacity' },
      { path: 'items.menuItem', select: 'name category preparationTime' },
      { path: 'assignedWaiter', select: 'firstName lastName' }
    ]);

    // Emit real-time notifications
    const io = req.app.get('io');
    io.emit('new-order', { order });
    io.to('kitchen').emit('kitchen-order', { order });
    io.to('waiter').emit('waiter-order', { order });

    res.status(201).json({
      message: 'Order placed successfully',
      order,
      estimatedTime: order.estimatedTime
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ message: 'Server error during order creation' });
  }
});

// @route   GET /api/orders
// @desc    Get orders with filters
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { 
      status, 
      tableNumber, 
      date, 
      page = 1, 
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const query = {};
    
    if (status) {
      if (Array.isArray(status)) {
        query.status = { $in: status };
      } else {
        query.status = status;
      }
    }

    if (tableNumber) {
      const table = await Table.findOne({ tableNumber });
      if (table) query.table = table._id;
    }

    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 1);
      query.createdAt = { $gte: startDate, $lt: endDate };
    }

    // Role-based filtering
    if (req.user.role === 'waiter') {
      query.assignedWaiter = req.user._id;
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const orders = await Order.find(query)
      .populate([
        { path: 'table', select: 'tableNumber capacity location' },
        { path: 'items.menuItem', select: 'name category price image' },
        { path: 'assignedWaiter', select: 'firstName lastName' }
      ])
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Order.countDocuments(query);

    res.json({
      orders,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/orders/:id
// @desc    Get single order
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate([
        { path: 'table', select: 'tableNumber capacity location' },
        { path: 'items.menuItem', select: 'name category price image description' },
        { path: 'assignedWaiter', select: 'firstName lastName username' }
      ]);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check authorization
    if (req.user.role === 'waiter' && 
        order.assignedWaiter && 
        order.assignedWaiter._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ order });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/orders/:id/status
// @desc    Update order status
// @access  Private
router.put('/:id/status', auth, async (req, res) => {
  try {
    const { status, itemStatuses } = req.body;
    const orderId = req.params.id;

    const order = await Order.findById(orderId)
      .populate([
        { path: 'table', select: 'tableNumber' },
        { path: 'items.menuItem', select: 'name' }
      ]);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Update individual item statuses if provided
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

    // Emit real-time updates
    const io = req.app.get('io');
    io.emit('order-status-updated', { 
      orderId, 
      status: order.status,
      tableNumber: order.table.tableNumber 
    });
    
    io.to(`table-${order.table.tableNumber}`).emit('order-update', { 
      order: {
        _id: order._id,
        status: order.status,
        items: order.items
      }
    });

    if (status === 'ready') {
      io.to('waiter').emit('order-ready', { order });
    }

    res.json({
      message: 'Order status updated successfully',
      order
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/orders/table/:tableNumber
// @desc    Get orders for specific table
// @access  Public (with session validation)
router.get('/table/:tableNumber', async (req, res) => {
  try {
    const { tableNumber } = req.params;
    const { sessionId } = req.query;

    if (!sessionId) {
      return res.status(400).json({ message: 'Session ID required' });
    }

    // Validate session
    const table = await Table.findOne({ 
      tableNumber,
      'currentSession.sessionId': sessionId,
      isActive: true 
    });

    if (!table) {
      return res.status(400).json({ message: 'Invalid session' });
    }

    const orders = await Order.find({
      table: table._id,
      sessionId
    })
    .populate([
      { path: 'items.menuItem', select: 'name category price image' }
    ])
    .sort({ createdAt: -1 });

    res.json({ orders });
  } catch (error) {
    console.error('Get table orders error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/orders/kitchen/queue
// @desc    Get kitchen order queue
// @access  Private (Kitchen/Admin)
router.get('/kitchen/queue', auth, authorize('kitchen', 'admin'), async (req, res) => {
  try {
    const { status = ['confirmed', 'preparing'] } = req.query;
    
    const orders = await Order.find({
      status: { $in: Array.isArray(status) ? status : [status] }
    })
    .populate([
      { path: 'table', select: 'tableNumber location' },
      { path: 'items.menuItem', select: 'name category preparationTime' }
    ])
    .sort({ 
      isRushOrder: -1, // Rush orders first
      createdAt: 1     // Then by creation time
    });

    res.json({ orders });
  } catch (error) {
    console.error('Get kitchen queue error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/orders/:id/payment
// @desc    Update payment status
// @access  Private
router.put('/:id/payment', auth, async (req, res) => {
  try {
    const { paymentMethod, paymentStatus } = req.body;
    
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { 
        paymentMethod, 
        paymentStatus,
        ...(paymentStatus === 'paid' && { status: 'paid' })
      },
      { new: true }
    ).populate([
      { path: 'table', select: 'tableNumber' },
      { path: 'items.menuItem', select: 'name price' }
    ]);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Emit real-time update
    const io = req.app.get('io');
    io.emit('payment-updated', { 
      orderId: order._id,
      paymentStatus,
      tableNumber: order.table.tableNumber 
    });

    res.json({
      message: 'Payment status updated successfully',
      order
    });
  } catch (error) {
    console.error('Update payment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/orders/:id/feedback
// @desc    Add customer feedback
// @access  Public
router.post('/:id/feedback', async (req, res) => {
  try {
    const { rating, feedback } = req.body;
    
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { 
        customerRating: rating,
        customerFeedback: feedback 
      },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json({
      message: 'Feedback submitted successfully',
      order: {
        _id: order._id,
        customerRating: order.customerRating,
        customerFeedback: order.customerFeedback
      }
    });
  } catch (error) {
    console.error('Add feedback error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/orders/:id/rush
// @desc    Mark order as rush
// @access  Private
router.put('/:id/rush', auth, async (req, res) => {
  try {
    const { isRushOrder } = req.body;
    
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { isRushOrder },
      { new: true }
    ).populate('table', 'tableNumber');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Emit real-time update to kitchen
    const io = req.app.get('io');
    io.to('kitchen').emit('rush-order-updated', { 
      orderId: order._id,
      isRushOrder,
      tableNumber: order.table.tableNumber 
    });

    res.json({
      message: `Order ${isRushOrder ? 'marked as rush' : 'rush status removed'}`,
      order
    });
  } catch (error) {
    console.error('Update rush status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;