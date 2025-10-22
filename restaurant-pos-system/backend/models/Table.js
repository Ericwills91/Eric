const mongoose = require('mongoose');

const tableSchema = new mongoose.Schema({
  tableNumber: {
    type: String,
    required: [true, 'Table number is required'],
    unique: true,
    trim: true
  },
  capacity: {
    type: Number,
    required: [true, 'Table capacity is required'],
    min: [1, 'Capacity must be at least 1'],
    max: [20, 'Capacity cannot exceed 20']
  },
  status: {
    type: String,
    enum: ['available', 'occupied', 'reserved', 'cleaning', 'out-of-service'],
    default: 'available'
  },
  location: {
    type: String,
    trim: true,
    maxlength: [100, 'Location cannot exceed 100 characters']
  },
  qrCode: {
    type: String,
    unique: true
  },
  currentSession: {
    sessionId: {
      type: String
    },
    startTime: {
      type: Date
    },
    customerCount: {
      type: Number,
      min: 0
    }
  },
  assignedWaiter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  }
}, {
  timestamps: true
});

// Index for performance
tableSchema.index({ tableNumber: 1 });
tableSchema.index({ status: 1 });
tableSchema.index({ assignedWaiter: 1 });

// Generate QR code before saving
tableSchema.pre('save', function(next) {
  if (!this.qrCode) {
    this.qrCode = `table-${this.tableNumber}-${Date.now()}`;
  }
  next();
});

module.exports = mongoose.model('Table', tableSchema);