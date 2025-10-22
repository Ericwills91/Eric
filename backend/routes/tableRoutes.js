const express = require('express');
const router = express.Router();
const {
  getTables,
  getTable,
  createTable,
  updateTable,
  deleteTable,
  updateTableStatus,
  assignWaiter,
  getTableByQR
} = require('../controllers/tableController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, getTables);
router.get('/:id', getTable);
router.get('/qr/:qrCode', getTableByQR); // Public - for QR code scanning

router.post('/', protect, authorize('admin'), createTable);
router.put('/:id', protect, authorize('admin'), updateTable);
router.delete('/:id', protect, authorize('admin'), deleteTable);
router.patch('/:id/status', protect, updateTableStatus);
router.patch('/:id/assign', protect, authorize('admin', 'waiter'), assignWaiter);

module.exports = router;
