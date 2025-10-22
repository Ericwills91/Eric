import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';

export async function register(req: Request, res: Response) {
  const { name, email, password, role, branch } = req.body as { name: string; email: string; password: string; role: 'admin' | 'waiter' | 'kitchen'; branch?: string };
  if (!name || !email || !password || !role) return res.status(400).json({ message: 'Missing fields' });

  const existing = await User.findOne({ email });
  if (existing) return res.status(409).json({ message: 'Email already in use' });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash, role, branch });
  return res.status(201).json({ id: user._id, name: user.name, email: user.email, role: user.role });
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body as { email: string; password: string };
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return res.status(401).json({ message: 'Invalid credentials' });

  const token = jwt.sign({ id: user.id, role: user.role, branch: user.branch }, process.env.JWT_SECRET || 'devsecret', { expiresIn: '7d' });
  return res.json({ token, user: { id: user.id, name: user.name, role: user.role, branch: user.branch } });
}
