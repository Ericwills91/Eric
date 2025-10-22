import mongoose from 'mongoose';

const inventoryItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    sku: { type: String, unique: true },
    quantity: { type: Number, default: 0 },
    unit: { type: String, default: 'pcs' },
    lowStockThreshold: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const InventoryItem = mongoose.model('InventoryItem', inventoryItemSchema);
