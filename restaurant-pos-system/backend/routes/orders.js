const express = require('express');
const {
  getOrders,
  getOrder,
  createOrder,
  updateOrderStatus,
  updateOrderItemStatus,
  getOrdersByTable,
  getKitchenOrders,
  cancelOrder
} = require('../controllers/orderController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Public routes (for customer tablets)
router.post('/', createOrder);
router.get('/table/:tableId', getOrdersByTable);

// Protected routes
router.get('/', protect, getOrders);
router.get('/kitchen', protect, authorize('kitchen', 'admin', 'waiter'), getKitchenOrders);
router.get('/:id', protect, getOrder);
router.put('/:id/status', protect, authorize('waiter', 'kitchen', 'admin'), updateOrderStatus);
router.put('/:id/items/:itemId/status', protect, authorize('kitchen', 'waiter', 'admin'), updateOrderItemStatus);
router.delete('/:id', protect, authorize('waiter', 'admin'), cancelOrder);

module.exports = router;