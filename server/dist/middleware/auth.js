"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.auth = auth;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
function auth(requiredRoles) {
    return (req, res, next) => {
        const header = req.headers.authorization || '';
        const token = header.startsWith('Bearer ') ? header.slice(7) : undefined;
        if (!token)
            return res.status(401).json({ message: 'Missing token' });
        try {
            const payload = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || 'devsecret');
            if (requiredRoles && !requiredRoles.includes(payload.role)) {
                return res.status(403).json({ message: 'Forbidden' });
            }
            req.user = { id: payload.id, role: payload.role, branch: payload.branch };
            next();
        }
        catch (e) {
            return res.status(401).json({ message: 'Invalid token' });
        }
    };
}
//# sourceMappingURL=auth.js.map