const express = require('express');
const { body, validationResult } = require('express-validator');
const Order = require('../models/Order');
const Table = require('../models/Table');
const MenuItem = require('../models/MenuItem');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/orders
// @desc    Get all orders
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { status, table, date, limit = 50 } = req.query;
    
    let query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (table) {
      query.table = table;
    }
    
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      query.createdAt = { $gte: startDate, $lt: endDate };
    }

    const orders = await Order.find(query)
      .populate('table', 'tableNumber capacity status')
      .populate('items.menuItem', 'name price category')
      .populate('servedBy', 'name')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/orders/active
// @desc    Get active orders
// @access  Private
router.get('/active', auth, async (req, res) => {
  try {
    const orders = await Order.find({
      status: { $in: ['pending', 'confirmed', 'preparing', 'ready'] }
    })
      .populate('table', 'tableNumber capacity status')
      .populate('items.menuItem', 'name price category')
      .populate('servedBy', 'name')
      .sort({ createdAt: 1 });

    res.json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    console.error('Get active orders error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/orders/:id
// @desc    Get single order
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('table', 'tableNumber capacity status')
      .populate('items.menuItem', 'name price category image')
      .populate('servedBy', 'name');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/orders
// @desc    Create new order
// @access  Public (for customer tablets)
router.post('/', [
  body('table').isMongoId().withMessage('Valid table ID is required'),
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.menuItem').isMongoId().withMessage('Valid menu item ID is required'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('customerNotes').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { table, items, customerNotes } = req.body;

    // Verify table exists and is available
    const tableData = await Table.findById(table);
    if (!tableData) {
      return res.status(404).json({ message: 'Table not found' });
    }

    // Calculate totals
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const menuItem = await MenuItem.findById(item.menuItem);
      if (!menuItem || !menuItem.isAvailable) {
        return res.status(400).json({ 
          message: `Item ${menuItem?.name || 'Unknown'} is not available` 
        });
      }

      let itemPrice = menuItem.price;
      
      // Add modifier prices
      if (item.modifiers) {
        for (const modifier of item.modifiers) {
          const modifierOption = menuItem.modifiers
            .find(m => m.name === modifier.name)
            ?.options.find(o => o.name === modifier.option);
          
          if (modifierOption) {
            itemPrice += modifierOption.price;
          }
        }
      }

      const totalItemPrice = itemPrice * item.quantity;
      subtotal += totalItemPrice;

      orderItems.push({
        menuItem: item.menuItem,
        quantity: item.quantity,
        price: itemPrice,
        modifiers: item.modifiers || [],
        specialInstructions: item.specialInstructions || '',
        status: 'pending'
      });
    }

    const tax = subtotal * 0.1; // 10% tax
    const total = subtotal + tax;

    // Create order
    const order = new Order({
      table,
      items: orderItems,
      subtotal,
      tax,
      total,
      customerNotes,
      estimatedTime: Math.max(...items.map(item => 
        MenuItem.findById(item.menuItem).then(menuItem => menuItem.preparationTime)
      )) || 30
    });

    await order.save();

    // Update table status
    tableData.status = 'occupied';
    tableData.currentOrder = order._id;
    await tableData.save();

    // Populate order for response
    await order.populate([
      { path: 'table', select: 'tableNumber capacity status' },
      { path: 'items.menuItem', select: 'name price category' }
    ]);

    // Emit real-time updates
    const io = req.app.get('io');
    io.to('waiters').emit('new-order', order);
    io.to('kitchen').emit('new-order', order);
    io.to(`table-${table}`).emit('order-confirmed', order);

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: order
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/orders/:id/status
// @desc    Update order status
// @access  Private
router.put('/:id/status', auth, [
  body('status').isIn(['pending', 'confirmed', 'preparing', 'ready', 'served', 'cancelled', 'completed']).withMessage('Invalid status'),
  body('waiterNotes').optional().trim(),
  body('kitchenNotes').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { status, waiterNotes, kitchenNotes } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Update order
    order.status = status;
    if (waiterNotes) order.waiterNotes = waiterNotes;
    if (kitchenNotes) order.kitchenNotes = kitchenNotes;
    
    if (status === 'served') {
      order.servedBy = req.user._id;
      order.actualTime = Math.floor((new Date() - order.createdAt) / 60000); // in minutes
    }

    await order.save();

    // Update table status if order is completed
    if (status === 'completed') {
      const table = await Table.findById(order.table);
      if (table) {
        table.status = 'available';
        table.currentOrder = null;
        await table.save();
      }
    }

    // Populate order for response
    await order.populate([
      { path: 'table', select: 'tableNumber capacity status' },
      { path: 'items.menuItem', select: 'name price category' },
      { path: 'servedBy', select: 'name' }
    ]);

    // Emit real-time updates
    const io = req.app.get('io');
    io.to('waiters').emit('order-updated', order);
    io.to('kitchen').emit('order-updated', order);
    io.to(`table-${order.table._id}`).emit('order-status-updated', order);

    res.json({
      success: true,
      message: 'Order status updated successfully',
      data: order
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/orders/:id/payment
// @desc    Update payment status
// @access  Private
router.put('/:id/payment', auth, authorize('admin', 'waiter', 'cashier'), [
  body('paymentStatus').isIn(['pending', 'paid', 'refunded']).withMessage('Invalid payment status'),
  body('paymentMethod').isIn(['cash', 'card', 'digital-wallet']).withMessage('Invalid payment method')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { paymentStatus, paymentMethod } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.paymentStatus = paymentStatus;
    order.paymentMethod = paymentMethod;

    if (paymentStatus === 'paid') {
      order.status = 'completed';
    }

    await order.save();

    // Update table status if payment is completed
    if (paymentStatus === 'paid') {
      const table = await Table.findById(order.table);
      if (table) {
        table.status = 'available';
        table.currentOrder = null;
        await table.save();
      }
    }

    // Emit real-time updates
    const io = req.app.get('io');
    io.to('waiters').emit('payment-updated', order);
    io.to(`table-${order.table}`).emit('payment-updated', order);

    res.json({
      success: true,
      message: 'Payment status updated successfully',
      data: order
    });
  } catch (error) {
    console.error('Update payment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/orders/:id
// @desc    Cancel order
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Only allow cancellation if order is not served
    if (['served', 'completed'].includes(order.status)) {
      return res.status(400).json({ message: 'Cannot cancel served or completed order' });
    }

    order.status = 'cancelled';
    await order.save();

    // Update table status
    const table = await Table.findById(order.table);
    if (table) {
      table.status = 'available';
      table.currentOrder = null;
      await table.save();
    }

    // Emit real-time updates
    const io = req.app.get('io');
    io.to('waiters').emit('order-cancelled', order);
    io.to('kitchen').emit('order-cancelled', order);
    io.to(`table-${order.table}`).emit('order-cancelled', order);

    res.json({
      success: true,
      message: 'Order cancelled successfully'
    });
  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;