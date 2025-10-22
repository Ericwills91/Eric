"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createOrder = createOrder;
exports.listOrders = listOrders;
exports.updateOrderStatus = updateOrderStatus;
exports.requestBill = requestBill;
const Order_1 = require("../models/Order");
const MenuItem_1 = require("../models/MenuItem");
const pricing_1 = require("../utils/pricing");
const socket_1 = require("../socket");
async function createOrder(req, res) {
    const { tableNumber, items, taxRate, discount, branch } = req.body;
    if (!tableNumber || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ message: 'Invalid order' });
    }
    const populated = [];
    for (const item of items) {
        const menu = await MenuItem_1.MenuItem.findById(item.menuItem);
        if (!menu || !menu.available)
            return res.status(400).json({ message: 'Item unavailable' });
        populated.push({
            menuItem: menu._id,
            nameSnapshot: menu.name,
            priceSnapshot: menu.price,
            quantity: item.quantity,
            instructions: item.instructions,
            modifiers: item.modifiers,
        });
    }
    const totals = (0, pricing_1.calculateTotals)(populated, taxRate ?? 0.1, discount ?? 0);
    const order = await Order_1.Order.create({ tableNumber, items: populated, status: 'received', ...totals, branch });
    // Deduct stock
    for (const it of items) {
        await MenuItem_1.MenuItem.findByIdAndUpdate(it.menuItem, { $inc: { stock: -it.quantity } });
    }
    const io = (0, socket_1.getIO)();
    io.to('waiter').emit('order:new', order);
    io.to('kitchen').emit('order:new', order);
    io.to(`table:${order.tableNumber}`).emit('order:status', order);
    res.status(201).json(order);
}
async function listOrders(req, res) {
    const { status, tableNumber, branch } = req.query;
    const query = {};
    if (status)
        query.status = status;
    if (tableNumber)
        query.tableNumber = tableNumber;
    if (branch)
        query.branch = branch;
    const orders = await Order_1.Order.find(query).sort({ createdAt: -1 });
    res.json(orders);
}
async function updateOrderStatus(req, res) {
    const { id } = req.params;
    const { status } = req.body;
    const order = await Order_1.Order.findByIdAndUpdate(id, { status }, { new: true });
    if (!order)
        return res.status(404).json({ message: 'Not found' });
    const io = (0, socket_1.getIO)();
    io.to('waiter').emit('order:update', order);
    io.to('kitchen').emit('order:update', order);
    io.to(`table:${order.tableNumber}`).emit('order:status', order);
    res.json(order);
}
async function requestBill(req, res) {
    const { id } = req.params;
    const order = await Order_1.Order.findByIdAndUpdate(id, { requestedBill: true }, { new: true });
    if (!order)
        return res.status(404).json({ message: 'Not found' });
    const io = (0, socket_1.getIO)();
    io.to('waiter').emit('order:billRequested', order);
    res.json(order);
}
//# sourceMappingURL=orderController.js.map