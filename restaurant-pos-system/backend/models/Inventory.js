const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Inventory item name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['ingredients', 'beverages', 'supplies', 'equipment'],
    lowercase: true
  },
  unit: {
    type: String,
    required: [true, 'Unit is required'],
    enum: ['kg', 'g', 'l', 'ml', 'pieces', 'boxes', 'bottles', 'cans'],
    lowercase: true
  },
  currentStock: {
    type: Number,
    required: [true, 'Current stock is required'],
    min: [0, 'Stock cannot be negative']
  },
  minimumStock: {
    type: Number,
    required: [true, 'Minimum stock level is required'],
    min: [0, 'Minimum stock cannot be negative']
  },
  maximumStock: {
    type: Number,
    required: [true, 'Maximum stock level is required'],
    min: [1, 'Maximum stock must be at least 1']
  },
  reorderPoint: {
    type: Number,
    required: [true, 'Reorder point is required'],
    min: [0, 'Reorder point cannot be negative']
  },
  costPerUnit: {
    type: Number,
    required: [true, 'Cost per unit is required'],
    min: [0, 'Cost cannot be negative']
  },
  supplier: {
    name: {
      type: String,
      trim: true,
      maxlength: [100, 'Supplier name cannot exceed 100 characters']
    },
    contact: {
      type: String,
      trim: true
    },
    email: {
      type: String,
      lowercase: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    }
  },
  expiryDate: {
    type: Date
  },
  batchNumber: {
    type: String,
    trim: true
  },
  location: {
    type: String,
    trim: true,
    maxlength: [100, 'Location cannot exceed 100 characters']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  alerts: {
    lowStock: {
      type: Boolean,
      default: false
    },
    expiringSoon: {
      type: Boolean,
      default: false
    },
    expired: {
      type: Boolean,
      default: false
    }
  },
  lastRestocked: {
    type: Date
  },
  lastUsed: {
    type: Date
  },
  usageHistory: [{
    date: {
      type: Date,
      default: Date.now
    },
    quantity: {
      type: Number,
      required: true
    },
    reason: {
      type: String,
      enum: ['order', 'waste', 'adjustment', 'restock'],
      required: true
    },
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order'
    },
    notes: String
  }]
}, {
  timestamps: true
});

// Indexes for performance
inventorySchema.index({ name: 1 });
inventorySchema.index({ category: 1 });
inventorySchema.index({ 'alerts.lowStock': 1 });
inventorySchema.index({ 'alerts.expiringSoon': 1 });
inventorySchema.index({ expiryDate: 1 });

// Virtual for stock status
inventorySchema.virtual('stockStatus').get(function() {
  if (this.currentStock <= 0) return 'out-of-stock';
  if (this.currentStock <= this.reorderPoint) return 'low-stock';
  if (this.currentStock <= this.minimumStock) return 'minimum';
  if (this.currentStock >= this.maximumStock) return 'overstocked';
  return 'normal';
});

// Virtual for total value
inventorySchema.virtual('totalValue').get(function() {
  return this.currentStock * this.costPerUnit;
});

// Method to update stock
inventorySchema.methods.updateStock = function(quantity, reason, orderId = null, notes = '') {
  this.currentStock += quantity;
  if (this.currentStock < 0) this.currentStock = 0;
  
  this.usageHistory.push({
    quantity: Math.abs(quantity),
    reason,
    orderId,
    notes
  });
  
  if (quantity < 0) {
    this.lastUsed = new Date();
  } else if (quantity > 0) {
    this.lastRestocked = new Date();
  }
  
  this.updateAlerts();
  return this;
};

// Method to update alerts
inventorySchema.methods.updateAlerts = function() {
  this.alerts.lowStock = this.currentStock <= this.reorderPoint;
  
  if (this.expiryDate) {
    const daysUntilExpiry = Math.ceil((this.expiryDate - new Date()) / (1000 * 60 * 60 * 24));
    this.alerts.expiringSoon = daysUntilExpiry <= 7 && daysUntilExpiry > 0;
    this.alerts.expired = daysUntilExpiry <= 0;
  }
  
  return this;
};

// Pre-save middleware to update alerts
inventorySchema.pre('save', function(next) {
  this.updateAlerts();
  next();
});

module.exports = mongoose.model('Inventory', inventorySchema);