import { Request, Response } from 'express';
import { MenuItem } from '../models/MenuItem';

export async function listMenu(req: Request, res: Response) {
  const branch = req.query.branch as string | undefined;
  const query = branch ? { branch } : {};
  const items = await MenuItem.find(query).sort({ category: 1, name: 1 });
  res.json(items);
}

export async function createMenuItem(req: Request, res: Response) {
  const item = await MenuItem.create(req.body);
  res.status(201).json(item);
}

export async function updateMenuItem(req: Request, res: Response) {
  const { id } = req.params;
  const updated = await MenuItem.findByIdAndUpdate(id, req.body, { new: true });
  if (!updated) return res.status(404).json({ message: 'Not found' });
  res.json(updated);
}

export async function deleteMenuItem(req: Request, res: Response) {
  const { id } = req.params;
  const deleted = await MenuItem.findByIdAndDelete(id);
  if (!deleted) return res.status(404).json({ message: 'Not found' });
  res.json({ success: true });
}
