import bcrypt from 'bcrypt';
import { User } from '../models/User.js';
import { signToken } from '../middleware/auth.js';

export async function register(req, res) {
  const { name, email, password, role } = req.body;
  const existing = await User.findOne({ email });
  if (existing) return res.status(400).json({ message: 'Email already in use' });
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash, role });
  const token = signToken(user);
  return res.status(201).json({ user: { id: user._id, name: user.name, email: user.email, role: user.role }, token });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });
  const ok = await user.verifyPassword(password);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
  const token = signToken(user);
  return res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role }, token });
}

export async function me(req, res) {
  const user = await User.findById(req.user.id).select('-passwordHash');
  return res.json({ user });
}
