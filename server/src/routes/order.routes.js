import { Router } from 'express';
import { createOrder, listOrders, updateOrderStatus, updateOrderItemStatus, requestBill, requestAssistance } from '../controllers/order.controller.js';
import { auth } from '../middleware/auth.js';

const router = Router();

// Customer creates order (no auth for prototype; in prod use table token)
router.post('/', createOrder);

// Staff endpoints
router.get('/', auth(['admin', 'waiter', 'kitchen']), listOrders);
router.patch('/:id/status', auth(['admin', 'waiter', 'kitchen']), updateOrderStatus);
router.patch('/:id/items/:itemIndex/status', auth(['admin', 'waiter', 'kitchen']), updateOrderItemStatus);
router.post('/:id/request-bill', requestBill);
router.post('/:id/request-assistance', requestAssistance);

export default router;
