const mongoose = require('mongoose');

const tableSchema = new mongoose.Schema({
  tableNumber: {
    type: Number,
    required: [true, 'Table number is required'],
    unique: true
  },
  capacity: {
    type: Number,
    required: [true, 'Table capacity is required'],
    min: 1,
    max: 20
  },
  status: {
    type: String,
    enum: ['available', 'occupied', 'reserved', 'cleaning'],
    default: 'available'
  },
  currentOrder: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order'
  },
  qrCode: {
    type: String,
    unique: true
  },
  location: {
    type: String,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Generate QR code before saving
tableSchema.pre('save', function(next) {
  if (!this.qrCode) {
    this.qrCode = `table-${this.tableNumber}-${Date.now()}`;
  }
  next();
});

module.exports = mongoose.model('Table', tableSchema);