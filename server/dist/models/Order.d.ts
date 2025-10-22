import mongoose, { Document, Types } from 'mongoose';
export type OrderStatus = 'received' | 'cooking' | 'ready' | 'served' | 'cancelled';
export interface IOrderItem {
    menuItem: Types.ObjectId;
    nameSnapshot: string;
    priceSnapshot: number;
    quantity: number;
    instructions?: string;
    modifiers?: Array<{
        name: string;
        priceDelta?: number;
    }>;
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
export declare const Order: mongoose.Model<IOrder, {}, {}, {}, mongoose.Document<unknown, {}, IOrder, {}, {}> & IOrder & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Order.d.ts.map