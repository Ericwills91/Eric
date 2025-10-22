const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  menuItem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MenuItem',
    required: true
  },
  itemName: {
    type: String,
    required: true
  },
  currentStock: {
    type: Number,
    required: true,
    min: 0
  },
  lowStockThreshold: {
    type: Number,
    default: 10
  },
  unit: {
    type: String,
    default: 'pieces'
  },
  lastRestocked: {
    type: Date,
    default: Date.now
  },
  branch: {
    type: String,
    default: 'Main Branch'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Inventory', inventorySchema);
