"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateTotals = calculateTotals;
function calculateTotals(items, taxRate = 0.1, discount = 0) {
    const subtotal = items.reduce((sum, item) => {
        const mods = (item.modifiers || []).reduce((m, mod) => m + (mod.priceDelta || 0), 0);
        return sum + (item.priceSnapshot + mods) * item.quantity;
    }, 0);
    const tax = +(subtotal * taxRate).toFixed(2);
    const totalBeforeDiscount = subtotal + tax;
    const total = +(totalBeforeDiscount - discount).toFixed(2);
    return { subtotal, tax, discount, total };
}
//# sourceMappingURL=pricing.js.map