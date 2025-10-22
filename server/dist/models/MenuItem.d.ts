import mongoose, { Document } from 'mongoose';
export interface IMenuItem extends Document {
    name: string;
    description?: string;
    category: string;
    price: number;
    imageUrl?: string;
    available: boolean;
    modifiers?: Array<{
        name: string;
        priceDelta?: number;
    }>;
    stock?: number;
    branch?: string;
}
export declare const MenuItem: mongoose.Model<IMenuItem, {}, {}, {}, mongoose.Document<unknown, {}, IMenuItem, {}, {}> & IMenuItem & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=MenuItem.d.ts.map