const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  menuItem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MenuItem',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Quantity must be at least 1']
  },
  price: {
    type: Number,
    required: true,
    min: [0, 'Price cannot be negative']
  },
  modifiers: [{
    name: String,
    option: String,
    price: {
      type: Number,
      default: 0
    }
  }],
  specialInstructions: {
    type: String,
    maxlength: [200, 'Special instructions cannot exceed 200 characters']
  },
  status: {
    type: String,
    enum: ['pending', 'preparing', 'ready', 'served'],
    default: 'pending'
  }
});

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    unique: true,
    required: true
  },
  table: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Table',
    required: true
  },
  tableNumber: {
    type: String,
    required: true
  },
  items: [orderItemSchema],
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'preparing', 'ready', 'served', 'paid', 'cancelled'],
    default: 'pending'
  },
  customerCount: {
    type: Number,
    min: [1, 'Customer count must be at least 1'],
    default: 1
  },
  subtotal: {
    type: Number,
    required: true,
    min: [0, 'Subtotal cannot be negative']
  },
  tax: {
    type: Number,
    required: true,
    min: [0, 'Tax cannot be negative']
  },
  discount: {
    type: Number,
    default: 0,
    min: [0, 'Discount cannot be negative']
  },
  total: {
    type: Number,
    required: true,
    min: [0, 'Total cannot be negative']
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'card', 'digital-wallet', 'pending'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  assignedWaiter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  kitchenNotes: {
    type: String,
    maxlength: [500, 'Kitchen notes cannot exceed 500 characters']
  },
  customerNotes: {
    type: String,
    maxlength: [300, 'Customer notes cannot exceed 300 characters']
  },
  estimatedTime: {
    type: Number, // in minutes
    min: [1, 'Estimated time must be at least 1 minute']
  },
  actualTime: {
    type: Number // in minutes
  },
  timestamps: {
    ordered: {
      type: Date,
      default: Date.now
    },
    confirmed: Date,
    preparing: Date,
    ready: Date,
    served: Date,
    paid: Date
  },
  sessionId: String,
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for performance
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ table: 1, status: 1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ assignedWaiter: 1 });
orderSchema.index({ 'timestamps.ordered': -1 });

// Generate order number before saving
orderSchema.pre('save', async function(next) {
  if (!this.orderNumber) {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const count = await this.constructor.countDocuments({
      createdAt: {
        $gte: new Date(date.getFullYear(), date.getMonth(), date.getDate()),
        $lt: new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1)
      }
    });
    this.orderNumber = `ORD-${dateStr}-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

// Update timestamps based on status
orderSchema.pre('save', function(next) {
  if (this.isModified('status')) {
    this.timestamps[this.status] = new Date();
  }
  next();
});

// Calculate totals
orderSchema.methods.calculateTotals = function(taxRate = 0.1) {
  this.subtotal = this.items.reduce((sum, item) => {
    const modifierTotal = item.modifiers.reduce((modSum, mod) => modSum + mod.price, 0);
    return sum + ((item.price + modifierTotal) * item.quantity);
  }, 0);
  
  this.tax = this.subtotal * taxRate;
  this.total = this.subtotal + this.tax - this.discount;
  
  return this;
};

module.exports = mongoose.model('Order', orderSchema);