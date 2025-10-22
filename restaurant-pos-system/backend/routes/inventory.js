const express = require('express');
const Inventory = require('../models/Inventory');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Get all inventory items
// @route   GET /api/inventory
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { 
      category, 
      lowStock, 
      expiring, 
      search,
      sortBy = 'name',
      sortOrder = 'asc',
      page = 1, 
      limit = 50 
    } = req.query;

    let query = { isActive: true };

    if (category) {
      query.category = category;
    }

    if (lowStock === 'true') {
      query['alerts.lowStock'] = true;
    }

    if (expiring === 'true') {
      query['alerts.expiringSoon'] = true;
    }

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const items = await Inventory.find(query)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Inventory.countDocuments(query);

    res.json({
      items,
      pagination: {
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        total,
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error fetching inventory', 
      error: error.message 
    });
  }
});

// @desc    Get inventory alerts
// @route   GET /api/inventory/alerts
// @access  Private
router.get('/alerts', protect, async (req, res) => {
  try {
    const lowStock = await Inventory.find({ 
      'alerts.lowStock': true, 
      isActive: true 
    });
    
    const expiring = await Inventory.find({ 
      'alerts.expiringSoon': true, 
      isActive: true 
    });
    
    const expired = await Inventory.find({ 
      'alerts.expired': true, 
      isActive: true 
    });

    res.json({
      lowStock,
      expiring,
      expired,
      counts: {
        lowStock: lowStock.length,
        expiring: expiring.length,
        expired: expired.length
      }
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error fetching inventory alerts', 
      error: error.message 
    });
  }
});

// @desc    Create inventory item
// @route   POST /api/inventory
// @access  Private (Admin/Manager)
router.post('/', protect, authorize('admin', 'waiter'), async (req, res) => {
  try {
    const item = await Inventory.create(req.body);
    res.status(201).json(item);
  } catch (error) {
    res.status(400).json({ 
      message: 'Error creating inventory item', 
      error: error.message 
    });
  }
});

// @desc    Update inventory item
// @route   PUT /api/inventory/:id
// @access  Private (Admin/Manager)
router.put('/:id', protect, authorize('admin', 'waiter'), async (req, res) => {
  try {
    const item = await Inventory.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!item) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    res.json(item);
  } catch (error) {
    res.status(400).json({ 
      message: 'Error updating inventory item', 
      error: error.message 
    });
  }
});

// @desc    Update stock
// @route   PATCH /api/inventory/:id/stock
// @access  Private
router.patch('/:id/stock', protect, async (req, res) => {
  try {
    const { quantity, reason, notes } = req.body;
    const item = await Inventory.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    item.updateStock(quantity, reason, null, notes);
    await item.save();

    // Emit real-time update for low stock alerts
    if (item.alerts.lowStock) {
      const io = req.app.get('io');
      io.to('waiters').emit('inventory-alert', {
        type: 'low-stock',
        item
      });
    }

    res.json(item);
  } catch (error) {
    res.status(400).json({ 
      message: 'Error updating stock', 
      error: error.message 
    });
  }
});

// @desc    Delete inventory item
// @route   DELETE /api/inventory/:id
// @access  Private (Admin)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const item = await Inventory.findByIdAndDelete(req.params.id);

    if (!item) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    res.json({ message: 'Inventory item deleted successfully' });
  } catch (error) {
    res.status(500).json({ 
      message: 'Error deleting inventory item', 
      error: error.message 
    });
  }
});

module.exports = router;