import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    menuItem: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },
    name: String,
    price: Number,
    quantity: { type: Number, default: 1 },
    modifiers: [{ name: String, priceDelta: Number }],
    notes: String,
    status: { type: String, enum: ['pending', 'cooking', 'ready', 'served', 'cancelled'], default: 'pending' },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    table: { type: mongoose.Schema.Types.ObjectId, ref: 'Table', required: true },
    items: [orderItemSchema],
    subtotal: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    status: { type: String, enum: ['received', 'cooking', 'ready', 'served', 'cancelled'], default: 'received' },
    requestedBill: { type: Boolean, default: false },
    requestedAssistance: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Order = mongoose.model('Order', orderSchema);
