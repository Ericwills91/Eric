const mongoose = require('mongoose');

const inventoryItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Item name is required'],
    trim: true,
    unique: true
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['ingredients', 'beverages', 'supplies', 'equipment']
  },
  currentStock: {
    type: Number,
    required: true,
    min: 0
  },
  minimumStock: {
    type: Number,
    required: true,
    min: 0
  },
  unit: {
    type: String,
    required: [true, 'Unit is required'],
    enum: ['kg', 'g', 'l', 'ml', 'pieces', 'boxes', 'bottles']
  },
  costPerUnit: {
    type: Number,
    required: true,
    min: 0
  },
  supplier: {
    name: String,
    contact: String,
    email: String
  },
  lastRestocked: {
    type: Date
  },
  expiryDate: {
    type: Date
  },
  isLowStock: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Check for low stock before saving
inventoryItemSchema.pre('save', function(next) {
  this.isLowStock = this.currentStock <= this.minimumStock;
  next();
});

// Index for efficient queries
inventoryItemSchema.index({ category: 1, isLowStock: 1 });
inventoryItemSchema.index({ name: 'text' });

module.exports = mongoose.model('InventoryItem', inventoryItemSchema);