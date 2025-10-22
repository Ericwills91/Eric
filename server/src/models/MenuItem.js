import mongoose from 'mongoose';

const modifierSchema = new mongoose.Schema(
  {
    name: String,
    priceDelta: { type: Number, default: 0 },
  },
  { _id: false }
);

const menuItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: String,
    category: { type: String, index: true },
    price: { type: Number, required: true },
    imageUrl: String,
    available: { type: Boolean, default: true },
    modifiers: [modifierSchema],
  },
  { timestamps: true }
);

export const MenuItem = mongoose.model('MenuItem', menuItemSchema);
