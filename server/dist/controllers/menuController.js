"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listMenu = listMenu;
exports.createMenuItem = createMenuItem;
exports.updateMenuItem = updateMenuItem;
exports.deleteMenuItem = deleteMenuItem;
const MenuItem_1 = require("../models/MenuItem");
async function listMenu(req, res) {
    const branch = req.query.branch;
    const query = branch ? { branch } : {};
    const items = await MenuItem_1.MenuItem.find(query).sort({ category: 1, name: 1 });
    res.json(items);
}
async function createMenuItem(req, res) {
    const item = await MenuItem_1.MenuItem.create(req.body);
    res.status(201).json(item);
}
async function updateMenuItem(req, res) {
    const { id } = req.params;
    const updated = await MenuItem_1.MenuItem.findByIdAndUpdate(id, req.body, { new: true });
    if (!updated)
        return res.status(404).json({ message: 'Not found' });
    res.json(updated);
}
async function deleteMenuItem(req, res) {
    const { id } = req.params;
    const deleted = await MenuItem_1.MenuItem.findByIdAndDelete(id);
    if (!deleted)
        return res.status(404).json({ message: 'Not found' });
    res.json({ success: true });
}
//# sourceMappingURL=menuController.js.map