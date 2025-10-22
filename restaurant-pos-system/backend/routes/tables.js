const express = require('express');
const { body, validationResult } = require('express-validator');
const Table = require('../models/Table');
const Order = require('../models/Order');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/tables
// @desc    Get all tables
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    
    let query = { isActive: true };
    if (status) {
      query.status = status;
    }

    const tables = await Table.find(query)
      .populate('currentOrder', 'orderNumber status total')
      .sort({ tableNumber: 1 });

    res.json({
      success: true,
      count: tables.length,
      data: tables
    });
  } catch (error) {
    console.error('Get tables error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/tables/:id
// @desc    Get single table
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const table = await Table.findById(req.params.id)
      .populate('currentOrder');

    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }

    res.json({
      success: true,
      data: table
    });
  } catch (error) {
    console.error('Get table error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/tables
// @desc    Create new table
// @access  Private (Admin)
router.post('/', auth, authorize('admin'), [
  body('tableNumber').isInt({ min: 1 }).withMessage('Table number must be a positive integer'),
  body('capacity').isInt({ min: 1, max: 20 }).withMessage('Capacity must be between 1 and 20'),
  body('location').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { tableNumber, capacity, location } = req.body;

    // Check if table number already exists
    const existingTable = await Table.findOne({ tableNumber });
    if (existingTable) {
      return res.status(400).json({ message: 'Table number already exists' });
    }

    const table = new Table({
      tableNumber,
      capacity,
      location
    });

    await table.save();

    res.status(201).json({
      success: true,
      message: 'Table created successfully',
      data: table
    });
  } catch (error) {
    console.error('Create table error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/tables/:id
// @desc    Update table
// @access  Private (Admin)
router.put('/:id', auth, authorize('admin'), [
  body('tableNumber').optional().isInt({ min: 1 }).withMessage('Table number must be a positive integer'),
  body('capacity').optional().isInt({ min: 1, max: 20 }).withMessage('Capacity must be between 1 and 20'),
  body('location').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const table = await Table.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }

    res.json({
      success: true,
      message: 'Table updated successfully',
      data: table
    });
  } catch (error) {
    console.error('Update table error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/tables/:id/status
// @desc    Update table status
// @access  Private
router.put('/:id/status', auth, [
  body('status').isIn(['available', 'occupied', 'reserved', 'cleaning']).withMessage('Invalid status')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { status } = req.body;

    const table = await Table.findById(req.params.id);
    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }

    table.status = status;
    await table.save();

    // Emit real-time updates
    const io = req.app.get('io');
    io.emit('table-status-updated', { tableId: table._id, status: table.status });

    res.json({
      success: true,
      message: 'Table status updated successfully',
      data: table
    });
  } catch (error) {
    console.error('Update table status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/tables/:id/orders
// @desc    Get table orders
// @access  Public
router.get('/:id/orders', async (req, res) => {
  try {
    const { limit = 10, status } = req.query;
    
    let query = { table: req.params.id };
    if (status) {
      query.status = status;
    }

    const orders = await Order.find(query)
      .populate('items.menuItem', 'name price category')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    console.error('Get table orders error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/tables/:id
// @desc    Delete table
// @access  Private (Admin)
router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const table = await Table.findById(req.params.id);
    if (!table) {
      return res.status(404).json({ message: 'Table not found' });
    }

    // Check if table has active orders
    const activeOrder = await Order.findOne({
      table: req.params.id,
      status: { $in: ['pending', 'confirmed', 'preparing', 'ready'] }
    });

    if (activeOrder) {
      return res.status(400).json({ 
        message: 'Cannot delete table with active orders' 
      });
    }

    table.isActive = false;
    await table.save();

    res.json({
      success: true,
      message: 'Table deleted successfully'
    });
  } catch (error) {
    console.error('Delete table error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;