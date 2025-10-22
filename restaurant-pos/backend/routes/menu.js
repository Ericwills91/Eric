const express = require('express');
const multer = require('multer');
const path = require('path');
const MenuItem = require('../models/MenuItem');
const { auth, authorize, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/menu-items/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'menu-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

// Create uploads directory if it doesn't exist
const fs = require('fs');
const uploadDir = 'uploads/menu-items';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// @route   GET /api/menu
// @desc    Get all menu items
// @access  Public
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { 
      category, 
      search, 
      available = 'true', 
      page = 1, 
      limit = 50,
      sortBy = 'name',
      sortOrder = 'asc'
    } = req.query;

    const query = {};
    
    if (category) query.category = category;
    if (available === 'true') query.isAvailable = true;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { ingredients: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const menuItems = await MenuItem.find(query)
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await MenuItem.countDocuments(query);

    res.json({
      menuItems,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
      categories: await MenuItem.distinct('category')
    });
  } catch (error) {
    console.error('Get menu items error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/menu/categories
// @desc    Get menu categories with counts
// @access  Public
router.get('/categories', async (req, res) => {
  try {
    const categories = await MenuItem.aggregate([
      { $match: { isAvailable: true } },
      { 
        $group: { 
          _id: '$category', 
          count: { $sum: 1 },
          avgPrice: { $avg: '$price' }
        } 
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({ categories });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/menu/:id
// @desc    Get single menu item
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const menuItem = await MenuItem.findById(req.params.id);
    
    if (!menuItem) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    res.json({ menuItem });
  } catch (error) {
    console.error('Get menu item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/menu
// @desc    Create new menu item
// @access  Private (Admin/Waiter)
router.post('/', auth, authorize('admin', 'waiter'), upload.single('image'), async (req, res) => {
  try {
    const menuItemData = { ...req.body };
    
    // Parse arrays from form data
    if (menuItemData.ingredients) {
      menuItemData.ingredients = JSON.parse(menuItemData.ingredients);
    }
    if (menuItemData.allergens) {
      menuItemData.allergens = JSON.parse(menuItemData.allergens);
    }
    if (menuItemData.dietary) {
      menuItemData.dietary = JSON.parse(menuItemData.dietary);
    }
    if (menuItemData.modifiers) {
      menuItemData.modifiers = JSON.parse(menuItemData.modifiers);
    }
    if (menuItemData.nutritionInfo) {
      menuItemData.nutritionInfo = JSON.parse(menuItemData.nutritionInfo);
    }

    // Add image path if uploaded
    if (req.file) {
      menuItemData.image = `/uploads/menu-items/${req.file.filename}`;
    }

    const menuItem = new MenuItem(menuItemData);
    await menuItem.save();

    res.status(201).json({
      message: 'Menu item created successfully',
      menuItem
    });
  } catch (error) {
    console.error('Create menu item error:', error);
    res.status(500).json({ message: 'Server error during menu item creation' });
  }
});

// @route   PUT /api/menu/:id
// @desc    Update menu item
// @access  Private (Admin/Waiter)
router.put('/:id', auth, authorize('admin', 'waiter'), upload.single('image'), async (req, res) => {
  try {
    const menuItemData = { ...req.body };
    
    // Parse arrays from form data
    if (menuItemData.ingredients) {
      menuItemData.ingredients = JSON.parse(menuItemData.ingredients);
    }
    if (menuItemData.allergens) {
      menuItemData.allergens = JSON.parse(menuItemData.allergens);
    }
    if (menuItemData.dietary) {
      menuItemData.dietary = JSON.parse(menuItemData.dietary);
    }
    if (menuItemData.modifiers) {
      menuItemData.modifiers = JSON.parse(menuItemData.modifiers);
    }
    if (menuItemData.nutritionInfo) {
      menuItemData.nutritionInfo = JSON.parse(menuItemData.nutritionInfo);
    }

    // Add image path if uploaded
    if (req.file) {
      menuItemData.image = `/uploads/menu-items/${req.file.filename}`;
    }

    const menuItem = await MenuItem.findByIdAndUpdate(
      req.params.id,
      menuItemData,
      { new: true, runValidators: true }
    );

    if (!menuItem) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    res.json({
      message: 'Menu item updated successfully',
      menuItem
    });
  } catch (error) {
    console.error('Update menu item error:', error);
    res.status(500).json({ message: 'Server error during menu item update' });
  }
});

// @route   DELETE /api/menu/:id
// @desc    Delete menu item
// @access  Private (Admin only)
router.delete('/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const menuItem = await MenuItem.findByIdAndDelete(req.params.id);
    
    if (!menuItem) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    // Delete image file if exists
    if (menuItem.image) {
      const imagePath = path.join(__dirname, '..', menuItem.image);
      fs.unlink(imagePath, (err) => {
        if (err) console.error('Error deleting image:', err);
      });
    }

    res.json({ message: 'Menu item deleted successfully' });
  } catch (error) {
    console.error('Delete menu item error:', error);
    res.status(500).json({ message: 'Server error during menu item deletion' });
  }
});

// @route   PUT /api/menu/:id/availability
// @desc    Toggle menu item availability
// @access  Private (Admin/Waiter)
router.put('/:id/availability', auth, authorize('admin', 'waiter'), async (req, res) => {
  try {
    const { isAvailable } = req.body;
    
    const menuItem = await MenuItem.findByIdAndUpdate(
      req.params.id,
      { isAvailable },
      { new: true }
    );

    if (!menuItem) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    // Emit real-time update
    const io = req.app.get('io');
    io.emit('menu-item-updated', { menuItem });

    res.json({
      message: `Menu item ${isAvailable ? 'enabled' : 'disabled'} successfully`,
      menuItem
    });
  } catch (error) {
    console.error('Toggle availability error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/menu/popular/items
// @desc    Get popular menu items
// @access  Public
router.get('/popular/items', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    
    const popularItems = await MenuItem.find({ isAvailable: true })
      .sort({ popularity: -1, 'ratings.average': -1 })
      .limit(parseInt(limit));

    res.json({ popularItems });
  } catch (error) {
    console.error('Get popular items error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/menu/:id/rate
// @desc    Rate a menu item
// @access  Public
router.post('/:id/rate', async (req, res) => {
  try {
    const { rating } = req.body;
    
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    const menuItem = await MenuItem.findById(req.params.id);
    if (!menuItem) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    // Calculate new average rating
    const currentTotal = menuItem.ratings.average * menuItem.ratings.count;
    const newCount = menuItem.ratings.count + 1;
    const newAverage = (currentTotal + rating) / newCount;

    menuItem.ratings.average = Math.round(newAverage * 10) / 10; // Round to 1 decimal
    menuItem.ratings.count = newCount;
    
    await menuItem.save();

    res.json({
      message: 'Rating submitted successfully',
      ratings: menuItem.ratings
    });
  } catch (error) {
    console.error('Rate menu item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;