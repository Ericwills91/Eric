import { IOrderItem } from '../models/Order';
export declare function calculateTotals(items: IOrderItem[], taxRate?: number, discount?: number): {
    subtotal: number;
    tax: number;
    discount: number;
    total: number;
};
//# sourceMappingURL=pricing.d.ts.map