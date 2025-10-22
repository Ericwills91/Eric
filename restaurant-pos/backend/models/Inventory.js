const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    unique: true
  },
  description: {
    type: String,
    trim: true
  },
  category: {
    type: String,
    required: true,
    enum: ['ingredients', 'beverages', 'supplies', 'equipment', 'cleaning']
  },
  unit: {
    type: String,
    required: true,
    enum: ['kg', 'g', 'l', 'ml', 'pieces', 'boxes', 'bottles', 'cans']
  },
  currentStock: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  minimumStock: {
    type: Number,
    required: true,
    min: 0,
    default: 10
  },
  maximumStock: {
    type: Number,
    required: true,
    min: 0
  },
  costPerUnit: {
    type: Number,
    required: true,
    min: 0
  },
  supplier: {
    name: {
      type: String,
      trim: true
    },
    contact: {
      type: String,
      trim: true
    },
    email: {
      type: String,
      trim: true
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
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastRestocked: {
    type: Date
  },
  stockMovements: [{
    type: {
      type: String,
      enum: ['in', 'out', 'adjustment', 'waste'],
      required: true
    },
    quantity: {
      type: Number,
      required: true
    },
    reason: {
      type: String,
      trim: true
    },
    date: {
      type: Date,
      default: Date.now
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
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
  }
}, {
  timestamps: true
});

// Virtual for stock status
inventorySchema.virtual('stockStatus').get(function() {
  if (this.currentStock <= 0) return 'out-of-stock';
  if (this.currentStock <= this.minimumStock) return 'low-stock';
  if (this.currentStock >= this.maximumStock) return 'overstocked';
  return 'in-stock';
});

// Virtual for days until expiry
inventorySchema.virtual('daysUntilExpiry').get(function() {
  if (!this.expiryDate) return null;
  const today = new Date();
  const expiry = new Date(this.expiryDate);
  const diffTime = expiry - today;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Update alerts before saving
inventorySchema.pre('save', function(next) {
  // Low stock alert
  this.alerts.lowStock = this.currentStock <= this.minimumStock;
  
  // Expiry alerts
  if (this.expiryDate) {
    const daysUntilExpiry = this.daysUntilExpiry;
    this.alerts.expiringSoon = daysUntilExpiry <= 7 && daysUntilExpiry > 0;
    this.alerts.expired = daysUntilExpiry <= 0;
  }
  
  next();
});

// Method to add stock movement
inventorySchema.methods.addStockMovement = function(type, quantity, reason, userId) {
  this.stockMovements.push({
    type,
    quantity,
    reason,
    user: userId
  });
  
  if (type === 'in') {
    this.currentStock += quantity;
    if (type === 'in') this.lastRestocked = new Date();
  } else if (type === 'out' || type === 'waste') {
    this.currentStock = Math.max(0, this.currentStock - quantity);
  } else if (type === 'adjustment') {
    this.currentStock = quantity;
  }
};

// Ensure virtual fields are serialized
inventorySchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Inventory', inventorySchema);