const express = require('express');
const router = express.Router();
const {
  getMenuItems,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  getMenuByCategory,
  updateAvailability
} = require('../controllers/menuController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getMenuItems);
router.get('/:id', getMenuItem);
router.get('/categories/:category', getMenuByCategory);

router.post('/', protect, authorize('admin'), createMenuItem);
router.put('/:id', protect, authorize('admin', 'waiter'), updateMenuItem);
router.delete('/:id', protect, authorize('admin'), deleteMenuItem);
router.patch('/:id/availability', protect, authorize('admin', 'waiter'), updateAvailability);

module.exports = router;
