import mongoose, { Schema, Document, Types } from 'mongoose';

export type OrderStatus = 'received' | 'cooking' | 'ready' | 'served' | 'cancelled';

export interface IOrderItem {
  menuItem: Types.ObjectId;
  nameSnapshot: string;
  priceSnapshot: number;
  quantity: number;
  instructions?: string;
  modifiers?: Array<{ name: string; priceDelta?: number }>;
}

export interface IOrder extends Document {
  tableNumber: string;
  items: IOrderItem[];
  status: OrderStatus;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  branch?: string;
  requestedBill?: boolean;
}

const OrderItemSchema = new Schema<IOrderItem>({
  menuItem: { type: Schema.Types.ObjectId, ref: 'MenuItem', required: true },
  nameSnapshot: { type: String, required: true },
  priceSnapshot: { type: Number, required: true },
  quantity: { type: Number, required: true },
  instructions: { type: String },
  modifiers: [{ name: String, priceDelta: Number }],
}, { _id: false });

const OrderSchema = new Schema<IOrder>({
  tableNumber: { type: String, required: true, index: true },
  items: { type: [OrderItemSchema], required: true },
  status: { type: String, enum: ['received', 'cooking', 'ready', 'served', 'cancelled'], default: 'received', index: true },
  subtotal: { type: Number, required: true },
  tax: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  total: { type: Number, required: true },
  branch: { type: String },
  requestedBill: { type: Boolean, default: false },
}, { timestamps: true });

export const Order = mongoose.model<IOrder>('Order', OrderSchema);
