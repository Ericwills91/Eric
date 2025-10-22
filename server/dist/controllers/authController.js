"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = register;
exports.login = login;
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = require("../models/User");
async function register(req, res) {
    const { name, email, password, role, branch } = req.body;
    if (!name || !email || !password || !role)
        return res.status(400).json({ message: 'Missing fields' });
    const existing = await User_1.User.findOne({ email });
    if (existing)
        return res.status(409).json({ message: 'Email already in use' });
    const passwordHash = await bcrypt_1.default.hash(password, 10);
    const user = await User_1.User.create({ name, email, passwordHash, role, branch });
    return res.status(201).json({ id: user._id, name: user.name, email: user.email, role: user.role });
}
async function login(req, res) {
    const { email, password } = req.body;
    const user = await User_1.User.findOne({ email });
    if (!user)
        return res.status(401).json({ message: 'Invalid credentials' });
    const valid = await bcrypt_1.default.compare(password, user.passwordHash);
    if (!valid)
        return res.status(401).json({ message: 'Invalid credentials' });
    const token = jsonwebtoken_1.default.sign({ id: user.id, role: user.role, branch: user.branch }, process.env.JWT_SECRET || 'devsecret', { expiresIn: '7d' });
    return res.json({ token, user: { id: user.id, name: user.name, role: user.role, branch: user.branch } });
}
//# sourceMappingURL=authController.js.map