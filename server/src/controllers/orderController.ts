import { Request, Response } from 'express';
import { Order } from '../models/Order';
import { MenuItem } from '../models/MenuItem';
import { calculateTotals } from '../utils/pricing';
import { getIO } from '../socket';

export async function createOrder(req: Request, res: Response) {
  const { tableNumber, items, taxRate, discount, branch } = req.body as any;
  if (!tableNumber || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Invalid order' });
  }
  const populated = [] as any[];
  for (const item of items) {
    const menu = await MenuItem.findById(item.menuItem);
    if (!menu || !menu.available) return res.status(400).json({ message: 'Item unavailable' });
    populated.push({
      menuItem: menu._id,
      nameSnapshot: menu.name,
      priceSnapshot: menu.price,
      quantity: item.quantity,
      instructions: item.instructions,
      modifiers: item.modifiers,
    });
  }
  const totals = calculateTotals(populated, taxRate ?? 0.1, discount ?? 0);
  const order = await Order.create({ tableNumber, items: populated, status: 'received', ...totals, branch });

  // Deduct stock
  for (const it of items) {
    await MenuItem.findByIdAndUpdate(it.menuItem, { $inc: { stock: -it.quantity } });
  }

  const io = getIO();
  io.to('waiter').emit('order:new', order);
  io.to('kitchen').emit('order:new', order);
  io.to(`table:${order.tableNumber}`).emit('order:status', order);

  res.status(201).json(order);
}

export async function listOrders(req: Request, res: Response) {
  const { status, tableNumber, branch } = req.query as any;
  const query: any = {};
  if (status) query.status = status;
  if (tableNumber) query.tableNumber = tableNumber;
  if (branch) query.branch = branch;
  const orders = await Order.find(query).sort({ createdAt: -1 });
  res.json(orders);
}

export async function updateOrderStatus(req: Request, res: Response) {
  const { id } = req.params;
  const { status } = req.body as { status: string };
  const order = await Order.findByIdAndUpdate(id, { status }, { new: true });
  if (!order) return res.status(404).json({ message: 'Not found' });

  const io = getIO();
  io.to('waiter').emit('order:update', order);
  io.to('kitchen').emit('order:update', order);
  io.to(`table:${order.tableNumber}`).emit('order:status', order);

  res.json(order);
}

export async function requestBill(req: Request, res: Response) {
  const { id } = req.params;
  const order = await Order.findByIdAndUpdate(id, { requestedBill: true }, { new: true });
  if (!order) return res.status(404).json({ message: 'Not found' });
  const io = getIO();
  io.to('waiter').emit('order:billRequested', order);
  res.json(order);
}
