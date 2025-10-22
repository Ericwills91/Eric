"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_1 = require("../middleware/auth");
const orderController_1 = require("../controllers/orderController");
const router = (0, express_1.Router)();
// Customer creates order (no auth, table session validation can be added later)
router.post('/', orderController_1.createOrder);
// Staff endpoints
router.get('/', (0, auth_1.auth)(['admin', 'waiter', 'kitchen']), orderController_1.listOrders);
router.patch('/:id/status', (0, auth_1.auth)(['admin', 'waiter', 'kitchen']), orderController_1.updateOrderStatus);
router.post('/:id/request-bill', orderController_1.requestBill);
exports.default = router;
//# sourceMappingURL=orderRoutes.js.map