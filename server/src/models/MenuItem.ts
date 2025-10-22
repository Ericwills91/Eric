import mongoose, { Schema, Document } from 'mongoose';

export interface IMenuItem extends Document {
  name: string;
  description?: string;
  category: string; // Starters, Main, Drinks, Desserts, Specials
  price: number;
  imageUrl?: string;
  available: boolean;
  modifiers?: Array<{ name: string; priceDelta?: number }>;
  stock?: number; // for inventory deduction
  branch?: string;
}

const MenuItemSchema = new Schema<IMenuItem>({
  name: { type: String, required: true },
  description: { type: String },
  category: { type: String, required: true, index: true },
  price: { type: Number, required: true },
  imageUrl: { type: String },
  available: { type: Boolean, default: true },
  modifiers: [{ name: String, priceDelta: Number }],
  stock: { type: Number, default: 0 },
  branch: { type: String },
}, { timestamps: true });

export const MenuItem = mongoose.model<IMenuItem>('MenuItem', MenuItemSchema);
