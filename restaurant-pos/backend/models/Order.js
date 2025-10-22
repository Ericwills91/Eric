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
    min: 1
  },
  price: {
    type: Number,
    required: true
  },
  modifiers: [{
    name: String,
    selectedOptions: [{
      name: String,
      price: Number
    }]
  }],
  specialInstructions: {
    type: String,
    trim: true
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
    required: true,
    unique: true
  },
  table: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Table',
    required: true
  },
  sessionId: {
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
    min: 1,
    default: 1
  },
  subtotal: {
    type: Number,
    required: true,
    min: 0
  },
  tax: {
    type: Number,
    required: true,
    min: 0
  },
  discount: {
    type: Number,
    default: 0,
    min: 0
  },
  total: {
    type: Number,
    required: true,
    min: 0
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
    trim: true
  },
  estimatedTime: {
    type: Number // in minutes
  },
  actualTime: {
    type: Number // in minutes
  },
  customerRating: {
    type: Number,
    min: 1,
    max: 5
  },
  customerFeedback: {
    type: String,
    trim: true
  },
  isRushOrder: {
    type: Boolean,
    default: false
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
  }
}, {
  timestamps: true
});

// Generate order number
orderSchema.pre('save', async function(next) {
  if (!this.orderNumber) {
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    const count = await this.constructor.countDocuments({
      createdAt: {
        $gte: new Date(today.getFullYear(), today.getMonth(), today.getDate()),
        $lt: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)
      }
    });
    this.orderNumber = `ORD-${dateStr}-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

// Calculate estimated time based on items
orderSchema.methods.calculateEstimatedTime = function() {
  let maxTime = 0;
  this.items.forEach(item => {
    if (item.menuItem && item.menuItem.preparationTime) {
      maxTime = Math.max(maxTime, item.menuItem.preparationTime);
    }
  });
  this.estimatedTime = maxTime + 5; // Add 5 minutes buffer
  return this.estimatedTime;
};

// Update status timestamps
orderSchema.pre('save', function(next) {
  if (this.isModified('status')) {
    this.timestamps[this.status] = new Date();
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);