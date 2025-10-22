const express = require('express');
const {
  getMenuItems,
  getMenuByCategory,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  uploadMenuImage,
  getCategories,
  toggleAvailability,
  upload
} = require('../controllers/menuController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/', getMenuItems);
router.get('/categories', getCategories);
router.get('/category/:category', getMenuByCategory);
router.get('/:id', getMenuItem);

// Protected routes
router.post('/', protect, authorize('admin', 'waiter'), createMenuItem);
router.put('/:id', protect, authorize('admin', 'waiter'), updateMenuItem);
router.delete('/:id', protect, authorize('admin'), deleteMenuItem);
router.post('/:id/image', protect, authorize('admin', 'waiter'), upload.single('image'), uploadMenuImage);
router.patch('/:id/availability', protect, authorize('admin', 'waiter', 'kitchen'), toggleAvailability);

module.exports = router;