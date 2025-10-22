const mongoose = require('mongoose');

const tableSchema = new mongoose.Schema({
  tableNumber: {
    type: String,
    required: [true, 'Please provide table number'],
    unique: true,
    trim: true
  },
  capacity: {
    type: Number,
    required: [true, 'Please provide table capacity'],
    min: 1
  },
  status: {
    type: String,
    enum: ['available', 'occupied', 'reserved', 'maintenance'],
    default: 'available'
  },
  qrCode: {
    type: String,
    unique: true
  },
  currentSession: {
    type: String,
    default: null
  },
  branch: {
    type: String,
    default: 'Main Branch'
  },
  location: {
    type: String,
    enum: ['indoor', 'outdoor', 'bar', 'private'],
    default: 'indoor'
  },
  assignedWaiter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Table', tableSchema);
