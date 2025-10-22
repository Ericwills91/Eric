import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { CartItem, MenuItem, SelectedModifier } from '../../types';

interface CartState {
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  tableNumber: string | null;
  sessionId: string | null;
  customerCount: number;
}

const TAX_RATE = 0.1; // 10% tax

const initialState: CartState = {
  items: [],
  subtotal: 0,
  tax: 0,
  total: 0,
  tableNumber: null,
  sessionId: null,
  customerCount: 1,
};

const calculateItemPrice = (menuItem: MenuItem, modifiers: SelectedModifier[]): number => {
  let price = menuItem.discountedPrice || menuItem.price;
  
  modifiers.forEach(modifier => {
    modifier.selectedOptions.forEach(option => {
      price += option.price;
    });
  });
  
  return price;
};

const calculateTotals = (items: CartItem[]) => {
  const subtotal = items.reduce((sum, item) => sum + item.totalPrice * item.quantity, 0);
  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax;
  
  return { subtotal, tax, total };
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<{
      menuItem: MenuItem;
      quantity: number;
      modifiers: SelectedModifier[];
      specialInstructions?: string;
    }>) => {
      const { menuItem, quantity, modifiers, specialInstructions } = action.payload;
      
      // Calculate item price with modifiers
      const itemPrice = calculateItemPrice(menuItem, modifiers);
      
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
          totalPrice: itemPrice,
        });
      }
      
      // Recalculate totals
      const totals = calculateTotals(state.items);
      state.subtotal = totals.subtotal;
      state.tax = totals.tax;
      state.total = totals.total;
    },
    
    updateCartItemQuantity: (state, action: PayloadAction<{
      index: number;
      quantity: number;
    }>) => {
      const { index, quantity } = action.payload;
      
      if (quantity <= 0) {
        state.items.splice(index, 1);
      } else {
        state.items[index].quantity = quantity;
      }
      
      // Recalculate totals
      const totals = calculateTotals(state.items);
      state.subtotal = totals.subtotal;
      state.tax = totals.tax;
      state.total = totals.total;
    },
    
    removeFromCart: (state, action: PayloadAction<number>) => {
      state.items.splice(action.payload, 1);
      
      // Recalculate totals
      const totals = calculateTotals(state.items);
      state.subtotal = totals.subtotal;
      state.tax = totals.tax;
      state.total = totals.total;
    },
    
    clearCart: (state) => {
      state.items = [];
      state.subtotal = 0;
      state.tax = 0;
      state.total = 0;
    },
    
    setTableSession: (state, action: PayloadAction<{
      tableNumber: string;
      sessionId: string;
    }>) => {
      state.tableNumber = action.payload.tableNumber;
      state.sessionId = action.payload.sessionId;
    },
    
    setCustomerCount: (state, action: PayloadAction<number>) => {
      state.customerCount = action.payload;
    },
    
    updateCartItemSpecialInstructions: (state, action: PayloadAction<{
      index: number;
      specialInstructions: string;
    }>) => {
      const { index, specialInstructions } = action.payload;
      state.items[index].specialInstructions = specialInstructions;
    },
  },
});

export const {
  addToCart,
  updateCartItemQuantity,
  removeFromCart,
  clearCart,
  setTableSession,
  setCustomerCount,
  updateCartItemSpecialInstructions,
} = cartSlice.actions;

export default cartSlice.reducer;