const express = require('express');
const { body, validationResult } = require('express-validator');
const InventoryItem = require('../models/InventoryItem');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/inventory
// @desc    Get all inventory items
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { category, lowStock, search } = req.query;
    
    let query = { isActive: true };
    
    if (category) {
      query.category = category;
    }
    
    if (lowStock === 'true') {
      query.isLowStock = true;
    }
    
    if (search) {
      query.$text = { $search: search };
    }

    const inventoryItems = await InventoryItem.find(query)
      .sort({ category: 1, name: 1 });

    res.json({
      success: true,
      count: inventoryItems.length,
      data: inventoryItems
    });
  } catch (error) {
    console.error('Get inventory error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/inventory/low-stock
// @desc    Get low stock items
// @access  Private
router.get('/low-stock', auth, async (req, res) => {
  try {
    const lowStockItems = await InventoryItem.find({
      isLowStock: true,
      isActive: true
    }).sort({ currentStock: 1 });

    res.json({
      success: true,
      count: lowStockItems.length,
      data: lowStockItems
    });
  } catch (error) {
    console.error('Get low stock error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/inventory/:id
// @desc    Get single inventory item
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const inventoryItem = await InventoryItem.findById(req.params.id);
    
    if (!inventoryItem) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    res.json({
      success: true,
      data: inventoryItem
    });
  } catch (error) {
    console.error('Get inventory item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/inventory
// @desc    Create new inventory item
// @access  Private (Admin)
router.post('/', auth, authorize('admin'), [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('category').isIn(['ingredients', 'beverages', 'supplies', 'equipment']).withMessage('Invalid category'),
  body('currentStock').isNumeric().isFloat({ min: 0 }).withMessage('Current stock must be a positive number'),
  body('minimumStock').isNumeric().isFloat({ min: 0 }).withMessage('Minimum stock must be a positive number'),
  body('unit').isIn(['kg', 'g', 'l', 'ml', 'pieces', 'boxes', 'bottles']).withMessage('Invalid unit'),
  body('costPerUnit').isNumeric().isFloat({ min: 0 }).withMessage('Cost per unit must be a positive number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const inventoryItem = new InventoryItem(req.body);
    await inventoryItem.save();

    res.status(201).json({
      success: true,
      message: 'Inventory item created successfully',
      data: inventoryItem
    });
  } catch (error) {
    console.error('Create inventory item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/inventory/:id
// @desc    Update inventory item
// @access  Private (Admin)
router.put('/:id', auth, authorize('admin'), [
  body('name').optional().trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('currentStock').optional().isNumeric().isFloat({ min: 0 }).withMessage('Current stock must be a positive number'),
  body('minimumStock').optional().isNumeric().isFloat({ min: 0 }).withMessage('Minimum stock must be a positive number'),
  body('costPerUnit').optional().isNumeric().isFloat({ min: 0 }).withMessage('Cost per unit must be a positive number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const inventoryItem = await InventoryItem.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!inventoryItem) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    res.json({
      success: true,
      message: 'Inventory item updated successfully',
      data: inventoryItem
    });
  } catch (error) {
    console.error('Update inventory item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/inventory/:id/stock
// @desc    Update stock levels
// @access  Private (Admin/Waiter)
router.put('/:id/stock', auth, authorize('admin', 'waiter'), [
  body('quantity').isNumeric().withMessage('Quantity is required'),
  body('operation').isIn(['add', 'subtract', 'set']).withMessage('Operation must be add, subtract, or set')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { quantity, operation } = req.body;

    const inventoryItem = await InventoryItem.findById(req.params.id);
    if (!inventoryItem) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    let newStock;
    switch (operation) {
      case 'add':
        newStock = inventoryItem.currentStock + quantity;
        break;
      case 'subtract':
        newStock = inventoryItem.currentStock - quantity;
        if (newStock < 0) {
          return res.status(400).json({ message: 'Insufficient stock' });
        }
        break;
      case 'set':
        newStock = quantity;
        break;
    }

    inventoryItem.currentStock = newStock;
    inventoryItem.lastRestocked = new Date();
    await inventoryItem.save();

    // Emit low stock alert if needed
    if (inventoryItem.isLowStock) {
      const io = req.app.get('io');
      io.to('waiters').emit('low-stock-alert', inventoryItem);
    }

    res.json({
      success: true,
      message: 'Stock updated successfully',
      data: inventoryItem
    });
  } catch (error) {
    console.error('Update stock error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/inventory/:id
// @desc    Delete inventory item
// @access  Private (Admin)
router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const inventoryItem = await InventoryItem.findByIdAndDelete(req.params.id);

    if (!inventoryItem) {
      return res.status(404).json({ message: 'Inventory item not found' });
    }

    res.json({
      success: true,
      message: 'Inventory item deleted successfully'
    });
  } catch (error) {
    console.error('Delete inventory item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;