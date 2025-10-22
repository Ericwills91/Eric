import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { CartState, CartItem, MenuItem, OrderModifier } from '../../types';

const initialState: CartState = {
  items: [],
  total: 0,
  itemCount: 0,
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem: (state, action: PayloadAction<{
      menuItem: MenuItem;
      quantity: number;
      modifiers?: OrderModifier[];
      specialInstructions?: string;
    }>) => {
      const { menuItem, quantity, modifiers = [], specialInstructions } = action.payload;
      
      // Check if item with same modifiers already exists
      const existingItemIndex = state.items.findIndex(item => 
        item.menuItem._id === menuItem._id &&
        JSON.stringify(item.modifiers) === JSON.stringify(modifiers) &&
        item.specialInstructions === specialInstructions
      );

      if (existingItemIndex >= 0) {
        // Update quantity of existing item
        state.items[existingItemIndex].quantity += quantity;
      } else {
        // Add new item
        state.items.push({
          menuItem,
          quantity,
          modifiers,
          specialInstructions,
        });
      }

      // Recalculate totals
      cartSlice.caseReducers.calculateTotals(state);
    },

    removeItem: (state, action: PayloadAction<number>) => {
      state.items.splice(action.payload, 1);
      cartSlice.caseReducers.calculateTotals(state);
    },

    updateItemQuantity: (state, action: PayloadAction<{
      index: number;
      quantity: number;
    }>) => {
      const { index, quantity } = action.payload;
      
      if (quantity <= 0) {
        state.items.splice(index, 1);
      } else {
        state.items[index].quantity = quantity;
      }

      cartSlice.caseReducers.calculateTotals(state);
    },

    updateItemModifiers: (state, action: PayloadAction<{
      index: number;
      modifiers: OrderModifier[];
    }>) => {
      const { index, modifiers } = action.payload;
      state.items[index].modifiers = modifiers;
      cartSlice.caseReducers.calculateTotals(state);
    },

    updateItemInstructions: (state, action: PayloadAction<{
      index: number;
      specialInstructions: string;
    }>) => {
      const { index, specialInstructions } = action.payload;
      state.items[index].specialInstructions = specialInstructions;
    },

    clearCart: (state) => {
      state.items = [];
      state.total = 0;
      state.itemCount = 0;
    },

    calculateTotals: (state) => {
      state.itemCount = state.items.reduce((total, item) => total + item.quantity, 0);
      
      state.total = state.items.reduce((total, item) => {
        const basePrice = item.menuItem.price;
        const modifierPrice = item.modifiers.reduce((sum, modifier) => sum + modifier.price, 0);
        const itemTotal = (basePrice + modifierPrice) * item.quantity;
        return total + itemTotal;
      }, 0);
    },
  },
});

export const {
  addItem,
  removeItem,
  updateItemQuantity,
  updateItemModifiers,
  updateItemInstructions,
  clearCart,
  calculateTotals,
} = cartSlice.actions;

export default cartSlice.reducer;