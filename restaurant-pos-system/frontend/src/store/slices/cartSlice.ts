import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { CartItem, MenuItem } from '../../types';

interface CartState {
  items: CartItem[];
  total: number;
  itemCount: number;
}

const initialState: CartState = {
  items: [],
  total: 0,
  itemCount: 0,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<{
      menuItem: MenuItem;
      quantity: number;
      modifiers: { name: string; option: string; price: number }[];
      specialInstructions?: string;
    }>) => {
      const { menuItem, quantity, modifiers, specialInstructions } = action.payload;
      
      // Calculate item price including modifiers
      let itemPrice = menuItem.price;
      modifiers.forEach(modifier => {
        itemPrice += modifier.price;
      });
      
      const cartItem: CartItem = {
        menuItem,
        quantity,
        modifiers,
        specialInstructions,
        price: itemPrice,
      };

      // Check if item with same modifiers already exists
      const existingItemIndex = state.items.findIndex(item => 
        item.menuItem._id === menuItem._id &&
        JSON.stringify(item.modifiers) === JSON.stringify(modifiers) &&
        item.specialInstructions === specialInstructions
      );

      if (existingItemIndex !== -1) {
        // Update quantity
        state.items[existingItemIndex].quantity += quantity;
      } else {
        // Add new item
        state.items.push(cartItem);
      }

      // Recalculate totals
      state.itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0);
      state.total = state.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    },
    
    removeFromCart: (state, action: PayloadAction<number>) => {
      state.items.splice(action.payload, 1);
      
      // Recalculate totals
      state.itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0);
      state.total = state.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    },
    
    updateQuantity: (state, action: PayloadAction<{ index: number; quantity: number }>) => {
      const { index, quantity } = action.payload;
      if (quantity <= 0) {
        state.items.splice(index, 1);
      } else {
        state.items[index].quantity = quantity;
      }
      
      // Recalculate totals
      state.itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0);
      state.total = state.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    },
    
    clearCart: (state) => {
      state.items = [];
      state.total = 0;
      state.itemCount = 0;
    },
  },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart } = cartSlice.actions;
export default cartSlice.reducer;