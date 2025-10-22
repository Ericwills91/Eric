const mongoose = require('mongoose');

const tableSchema = new mongoose.Schema({
  tableNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  capacity: {
    type: Number,
    required: true,
    min: 1,
    max: 20
  },
  status: {
    type: String,
    enum: ['available', 'occupied', 'reserved', 'cleaning', 'maintenance'],
    default: 'available'
  },
  qrCode: {
    type: String,
    unique: true
  },
  location: {
    type: String,
    enum: ['indoor', 'outdoor', 'private', 'bar'],
    default: 'indoor'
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
  }
}, {
  timestamps: true
});

// Generate QR code data
tableSchema.methods.generateQRCode = function() {
  return `${process.env.FRONTEND_URL}/table/${this.tableNumber}?session=${this.currentSession.sessionId}`;
};

module.exports = mongoose.model('Table', tableSchema);