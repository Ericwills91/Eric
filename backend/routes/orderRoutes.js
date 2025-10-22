const express = require('express');
const router = express.Router();
const {
  getOrders,
  getOrder,
  createOrder,
  updateOrderStatus,
  updateOrderItemStatus,
  requestAssistance,
  requestBill,
  completeOrder,
  getOrderStats
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, getOrders);
router.get('/stats/summary', protect, getOrderStats);
router.get('/:id', protect, getOrder);

router.post('/', createOrder); // Public - customers can create orders
router.put('/:id/status', protect, updateOrderStatus);
router.put('/:id/items/:itemId/status', protect, authorize('kitchen', 'admin'), updateOrderItemStatus);
router.patch('/:id/assistance', requestAssistance); // Public
router.patch('/:id/bill', requestBill); // Public
router.put('/:id/complete', protect, authorize('waiter', 'cashier', 'admin'), completeOrder);

module.exports = router;
