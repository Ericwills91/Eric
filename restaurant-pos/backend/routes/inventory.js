const express = require('express');
const Inventory = require('../models/Inventory');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/inventory
// @desc    Get all inventory items
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { 
      category, 
      status, 
      search, 
      page = 1, 
      limit = 50,
      sortBy = 'name',
      sortOrder = 'asc'
    } = req.query;

    const query = { isActive: true };
    
    if (category) query.category = category;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by stock status
    if (status) {
      switch (status) {
        case 'low-stock':
          query.$expr = { $lte: ['$currentStock', '$minimumStock'] };
          break;
        case 'out-of-stock':
          query.currentStock = 0;
          break;
        case 'overstocked':
          query.$expr = { $gte: ['$currentStock', '$maximumStock'] };
          break;
        case 'in-stock':
          query.$expr = { 
            $and: [
              { $gt: ['$currentStock', 0] },
              { $gt: ['$currentStock', '$minimumStock'] },
              { $lt: ['$currentStock', '$maximumStock'] }
            ]
          };
          break;
      }
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const items = await Inventory.find(query)
      .populate('stockMovements.user', 'firstName lastName')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Inventory.countDocuments(query);

    res.json({
      items,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get inventory error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/inventory/:id
// @desc    Get single inventory item
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const item = await Inventory.findById(req.params.id)
      .populate('stockMovements.user', 'firstName lastName username');

    if (!item) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    res.json({ item });
  } catch (error) {
    console.error('Get inventory item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/inventory
// @desc    Create new inventory item
// @access  Private (Admin only)
router.post('/', auth, authorize('admin'), async (req, res) => {
  try {
    const itemData = req.body;
    
    // Check if item with same name exists
    const existingItem = await Inventory.findOne({ 
      name: { $regex: new RegExp(`^${itemData.name}$`, 'i') },
      isActive: true 
    });

    if (existingItem) {
      return res.status(400).json({ message: 'Item with this name already exists' });
    }

    const item = new Inventory(itemData);
    
    // Add initial stock movement if currentStock > 0
    if (itemData.currentStock > 0) {
      item.addStockMovement('in', itemData.currentStock, 'Initial stock', req.user._id);
    }

    await item.save();

    res.status(201).json({
      message: 'Inventory item created successfully',
      item
    });
  } catch (error) {
    console.error('Create inventory item error:', error);
    res.status(500).json({ message: 'Server error during inventory item creation' });
  }
});

// @route   PUT /api/inventory/:id
// @desc    Update inventory item
// @access  Private (Admin only)
router.put('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const item = await Inventory.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!item) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    res.json({
      message: 'Inventory item updated successfully',
      item
    });
  } catch (error) {
    console.error('Update inventory item error:', error);
    res.status(500).json({ message: 'Server error during inventory item update' });
  }
});

// @route   POST /api/inventory/:id/stock
// @desc    Add or remove stock
// @access  Private
router.post('/:id/stock', auth, async (req, res) => {
  try {
    const { type, quantity, reason } = req.body;
    
    if (!['in', 'out', 'adjustment', 'waste'].includes(type)) {
      return res.status(400).json({ message: 'Invalid stock movement type' });
    }

    if (!quantity || quantity <= 0) {
      return res.status(400).json({ message: 'Quantity must be greater than 0' });
    }

    const item = await Inventory.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    // Check if there's enough stock for 'out' operations
    if ((type === 'out' || type === 'waste') && item.currentStock < quantity) {
      return res.status(400).json({ 
        message: 'Insufficient stock',
        currentStock: item.currentStock,
        requested: quantity
      });
    }

    item.addStockMovement(type, quantity, reason, req.user._id);
    await item.save();

    // Emit real-time update for low stock alerts
    const io = req.app.get('io');
    if (item.alerts.lowStock || item.currentStock === 0) {
      io.emit('inventory-alert', {
        itemId: item._id,
        name: item.name,
        currentStock: item.currentStock,
        minimumStock: item.minimumStock,
        status: item.stockStatus
      });
    }

    res.json({
      message: 'Stock updated successfully',
      item,
      movement: item.stockMovements[item.stockMovements.length - 1]
    });
  } catch (error) {
    console.error('Stock movement error:', error);
    res.status(500).json({ message: 'Server error during stock movement' });
  }
});

// @route   GET /api/inventory/alerts/all
// @desc    Get all inventory alerts
// @access  Private
router.get('/alerts/all', auth, async (req, res) => {
  try {
    const lowStockItems = await Inventory.find({
      isActive: true,
      'alerts.lowStock': true
    }).select('name currentStock minimumStock category');

    const expiringSoonItems = await Inventory.find({
      isActive: true,
      'alerts.expiringSoon': true
    }).select('name expiryDate category');

    const expiredItems = await Inventory.find({
      isActive: true,
      'alerts.expired': true
    }).select('name expiryDate category');

    res.json({
      lowStock: lowStockItems,
      expiringSoon: expiringSoonItems,
      expired: expiredItems,
      totalAlerts: lowStockItems.length + expiringSoonItems.length + expiredItems.length
    });
  } catch (error) {
    console.error('Get inventory alerts error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/inventory/stats/overview
// @desc    Get inventory statistics
// @access  Private
router.get('/stats/overview', auth, async (req, res) => {
  try {
    const totalItems = await Inventory.countDocuments({ isActive: true });
    const lowStockItems = await Inventory.countDocuments({ 
      isActive: true,
      'alerts.lowStock': true 
    });
    const outOfStockItems = await Inventory.countDocuments({ 
      isActive: true,
      currentStock: 0 
    });
    const expiredItems = await Inventory.countDocuments({ 
      isActive: true,
      'alerts.expired': true 
    });

    // Calculate total inventory value
    const inventoryValue = await Inventory.aggregate([
      { $match: { isActive: true } },
      { 
        $group: { 
          _id: null, 
          totalValue: { 
            $sum: { $multiply: ['$currentStock', '$costPerUnit'] } 
          }
        } 
      }
    ]);

    // Category breakdown
    const categoryBreakdown = await Inventory.aggregate([
      { $match: { isActive: true } },
      { 
        $group: { 
          _id: '$category', 
          count: { $sum: 1 },
          totalValue: { $sum: { $multiply: ['$currentStock', '$costPerUnit'] } }
        } 
      },
      { $sort: { count: -1 } }
    ]);

    res.json({
      totalItems,
      lowStockItems,
      outOfStockItems,
      expiredItems,
      totalValue: inventoryValue[0]?.totalValue || 0,
      categoryBreakdown
    });
  } catch (error) {
    console.error('Get inventory stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/inventory/movements/history
// @desc    Get stock movement history
// @access  Private
router.get('/movements/history', auth, async (req, res) => {
  try {
    const { 
      itemId, 
      type, 
      startDate, 
      endDate, 
      page = 1, 
      limit = 50 
    } = req.query;

    const matchStage = { isActive: true };
    if (itemId) matchStage._id = require('mongoose').Types.ObjectId(itemId);

    const pipeline = [
      { $match: matchStage },
      { $unwind: '$stockMovements' },
      {
        $lookup: {
          from: 'users',
          localField: 'stockMovements.user',
          foreignField: '_id',
          as: 'stockMovements.user'
        }
      },
      { $unwind: { path: '$stockMovements.user', preserveNullAndEmptyArrays: true } }
    ];

    // Filter by movement type
    if (type) {
      pipeline.push({ $match: { 'stockMovements.type': type } });
    }

    // Filter by date range
    if (startDate || endDate) {
      const dateFilter = {};
      if (startDate) dateFilter.$gte = new Date(startDate);
      if (endDate) dateFilter.$lte = new Date(endDate);
      pipeline.push({ $match: { 'stockMovements.date': dateFilter } });
    }

    // Sort and paginate
    pipeline.push(
      { $sort: { 'stockMovements.date': -1 } },
      { $skip: (page - 1) * limit },
      { $limit: parseInt(limit) },
      {
        $project: {
          itemName: '$name',
          category: '$category',
          unit: '$unit',
          movement: '$stockMovements'
        }
      }
    );

    const movements = await Inventory.aggregate(pipeline);

    res.json({
      movements,
      currentPage: page,
      limit: parseInt(limit)
    });
  } catch (error) {
    console.error('Get movement history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/inventory/:id
// @desc    Delete inventory item (soft delete)
// @access  Private (Admin only)
router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const item = await Inventory.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!item) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    res.json({ message: 'Inventory item deleted successfully' });
  } catch (error) {
    console.error('Delete inventory item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;