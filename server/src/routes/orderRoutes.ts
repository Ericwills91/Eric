import { Router } from 'express';
import { auth } from '../middleware/auth';
import { createOrder, listOrders, updateOrderStatus, requestBill } from '../controllers/orderController';

const router = Router();

// Customer creates order (no auth, table session validation can be added later)
router.post('/', createOrder);

// Staff endpoints
router.get('/', auth(['admin', 'waiter', 'kitchen']), listOrders);
router.patch('/:id/status', auth(['admin', 'waiter', 'kitchen']), updateOrderStatus);
router.post('/:id/request-bill', requestBill);

export default router;
