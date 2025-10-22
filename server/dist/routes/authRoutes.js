"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authController_1 = require("../controllers/authController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Only admins can register staff accounts
router.post('/register', (0, auth_1.auth)(['admin']), authController_1.register);
router.post('/login', authController_1.login);
exports.default = router;
//# sourceMappingURL=authRoutes.js.map