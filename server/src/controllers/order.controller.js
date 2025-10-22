import { Order } from '../models/Order.js';
import { Table } from '../models/Table.js';
import { emitToRole, emitToTable } from '../sockets/index.js';

function calculateTotals(items) {
  const subtotal = items.reduce((sum, it) => sum + (it.price + (it.modifiers?.reduce((m, x) => m + (x.priceDelta || 0), 0) || 0)) * it.quantity, 0);
  const tax = Math.round(subtotal * 0.1 * 100) / 100; // 10% tax
  const total = Math.round((subtotal + tax) * 100) / 100;
  return { subtotal, tax, discount: 0, total };
}

export async function createOrder(req, res) {
  const { tableId, items } = req.body;
  const totals = calculateTotals(items);
  const order = await Order.create({ table: tableId, items, ...totals });
  await Table.findByIdAndUpdate(tableId, { activeOrder: order._id, status: 'occupied' });
  emitToRole('waiter', 'order:new', { order });
  emitToRole('kitchen', 'order:new', { order });
  emitToTable(tableId, 'order:update', { order });
  res.status(201).json({ order });
}

export async function listOrders(req, res) {
  const { status } = req.query;
  const q = status ? { status } : {};
  const orders = await Order.find(q).sort({ createdAt: -1 }).populate('table');
  res.json({ orders });
}

export async function updateOrderStatus(req, res) {
  const { id } = req.params;
  const { status } = req.body;
  const order = await Order.findByIdAndUpdate(id, { status }, { new: true });
  emitToRole('waiter', 'order:update', { order });
  emitToRole('kitchen', 'order:update', { order });
  emitToTable(order.table.toString(), 'order:update', { order });
  res.json({ order });
}

export async function updateOrderItemStatus(req, res) {
  const { id, itemIndex } = req.params;
  const { status } = req.body;
  const order = await Order.findById(id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  const index = parseInt(itemIndex, 10);
  order.items[index].status = status;
  await order.save();
  emitToRole('waiter', 'order:update', { order });
  emitToRole('kitchen', 'order:update', { order });
  emitToTable(order.table.toString(), 'order:update', { order });
  res.json({ order });
}

export async function requestBill(req, res) {
  const { id } = req.params;
  const order = await Order.findByIdAndUpdate(id, { requestedBill: true }, { new: true });
  emitToRole('waiter', 'order:bill_requested', { order });
  emitToTable(order.table.toString(), 'order:update', { order });
  res.json({ order });
}

export async function requestAssistance(req, res) {
  const { id } = req.params;
  const order = await Order.findByIdAndUpdate(id, { requestedAssistance: true }, { new: true });
  emitToRole('waiter', 'order:assistance', { order });
  emitToTable(order.table.toString(), 'order:update', { order });
  res.json({ order });
}
