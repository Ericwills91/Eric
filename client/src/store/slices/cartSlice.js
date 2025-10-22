import { createSlice } from '@reduxjs/toolkit';

const slice = createSlice({
  name: 'cart',
  initialState: { items: [] },
  reducers: {
    addToCart(state, action) {
      const item = action.payload;
      const existing = state.items.find((x) => x.menuItem === item.menuItem && JSON.stringify(x.modifiers||[]) === JSON.stringify(item.modifiers||[]));
      if (existing) existing.quantity += item.quantity || 1;
      else state.items.push({ ...item, quantity: item.quantity || 1 });
    },
    removeFromCart(state, action) {
      state.items = state.items.filter((_, idx) => idx !== action.payload);
    },
    updateQuantity(state, action) {
      const { index, quantity } = action.payload;
      if (state.items[index]) state.items[index].quantity = Math.max(1, quantity);
    },
    clearCart(state) { state.items = []; },
  },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart } = slice.actions;
export default slice.reducer;
