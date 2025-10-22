"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const menuController_1 = require("../controllers/menuController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.get('/', menuController_1.listMenu);
router.post('/', (0, auth_1.auth)(['admin']), menuController_1.createMenuItem);
router.put('/:id', (0, auth_1.auth)(['admin']), menuController_1.updateMenuItem);
router.delete('/:id', (0, auth_1.auth)(['admin']), menuController_1.deleteMenuItem);
exports.default = router;
//# sourceMappingURL=menuRoutes.js.map