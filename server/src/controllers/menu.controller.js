import { MenuItem } from '../models/MenuItem.js';

export async function listMenu(_req, res) {
  const items = await MenuItem.find({ available: true }).sort({ category: 1, name: 1 });
  res.json({ items });
}

export async function createMenuItem(req, res) {
  const item = await MenuItem.create(req.body);
  res.status(201).json({ item });
}

export async function updateMenuItem(req, res) {
  const { id } = req.params;
  const item = await MenuItem.findByIdAndUpdate(id, req.body, { new: true });
  res.json({ item });
}

export async function deleteMenuItem(req, res) {
  const { id } = req.params;
  await MenuItem.findByIdAndDelete(id);
  res.status(204).send();
}
