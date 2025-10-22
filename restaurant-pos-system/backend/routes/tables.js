const express = require('express');
const {
  getTables,
  getTable,
  getTableByQR,
  createTable,
  updateTable,
  updateTableStatus,
  assignWaiter,
  generateQRCode,
  deleteTable,
  requestAssistance,
  requestBill
} = require('../controllers/tableController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Public routes (for customer tablets)
router.get('/qr/:qrCode', getTableByQR);
router.get('/:id', getTable);
router.post('/:id/assistance', requestAssistance);
router.post('/:id/bill', requestBill);

// Protected routes
router.get('/', protect, getTables);
router.post('/', protect, authorize('admin'), createTable);
router.put('/:id', protect, authorize('admin', 'waiter'), updateTable);
router.patch('/:id/status', protect, authorize('admin', 'waiter'), updateTableStatus);
router.patch('/:id/assign-waiter', protect, authorize('admin', 'waiter'), assignWaiter);
router.get('/:id/qr-code', protect, authorize('admin', 'waiter'), generateQRCode);
router.delete('/:id', protect, authorize('admin'), deleteTable);

module.exports = router;