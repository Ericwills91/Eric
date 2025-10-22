import mongoose from 'mongoose';

const tableSchema = new mongoose.Schema(
  {
    number: { type: String, required: true, unique: true },
    qrCode: { type: String },
    activeOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
    seats: { type: Number, default: 2 },
    status: { type: String, enum: ['vacant', 'occupied', 'needs_service', 'bill_requested'], default: 'vacant' },
  },
  { timestamps: true }
);

export const Table = mongoose.model('Table', tableSchema);
