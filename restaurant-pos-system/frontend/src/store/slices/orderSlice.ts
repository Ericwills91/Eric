import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Order } from '../../types';
import apiService from '../../services/api';

interface OrderState {
  orders: Order[];
  currentOrder: Order | null;
  kitchenOrders: Order[];
  isLoading: boolean;
  error: string | null;
  filters: {
    status: string[];
    table: string | null;
    waiter: string | null;
    date: string | null;
  };
}

const initialState: OrderState = {
  orders: [],
  currentOrder: null,
  kitchenOrders: [],
  isLoading: false,
  error: null,
  filters: {
    status: [],
    table: null,
    waiter: null,
    date: null,
  },
};

// Async thunks
export const fetchOrders = createAsyncThunk(
  'orders/fetchOrders',
  async (params: any = {}, { rejectWithValue }) => {
    try {
      const response = await apiService.orders.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch orders');
    }
  }
);

export const fetchOrderById = createAsyncThunk(
  'orders/fetchById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await apiService.orders.getById(id);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch order');
    }
  }
);

export const fetchOrdersByTable = createAsyncThunk(
  'orders/fetchByTable',
  async ({ tableId, params }: { tableId: string; params?: any }, { rejectWithValue }) => {
    try {
      const response = await apiService.orders.getByTable(tableId, params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch orders');
    }
  }
);

export const fetchKitchenOrders = createAsyncThunk(
  'orders/fetchKitchenOrders',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiService.orders.getKitchenOrders();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch kitchen orders');
    }
  }
);

export const createOrder = createAsyncThunk(
  'orders/createOrder',
  async (orderData: any, { rejectWithValue }) => {
    try {
      const response = await apiService.orders.create(orderData);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create order');
    }
  }
);

export const updateOrderStatus = createAsyncThunk(
  'orders/updateStatus',
  async ({ id, status }: { id: string; status: string }, { rejectWithValue }) => {
    try {
      const response = await apiService.orders.updateStatus(id, status);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update order status');
    }
  }
);

export const updateOrderItemStatus = createAsyncThunk(
  'orders/updateItemStatus',
  async ({ 
    orderId, 
    itemId, 
    status 
  }: { 
    orderId: string; 
    itemId: string; 
    status: string; 
  }, { rejectWithValue }) => {
    try {
      const response = await apiService.orders.updateItemStatus(orderId, itemId, status);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update item status');
    }
  }
);

export const cancelOrder = createAsyncThunk(
  'orders/cancelOrder',
  async (id: string, { rejectWithValue }) => {
    try {
      await apiService.orders.cancel(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to cancel order');
    }
  }
);

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    setCurrentOrder: (state, action: PayloadAction<Order | null>) => {
      state.currentOrder = action.payload;
    },
    setFilters: (state, action: PayloadAction<Partial<OrderState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = {
        status: [],
        table: null,
        waiter: null,
        date: null,
      };
    },
    clearError: (state) => {
      state.error = null;
    },
    addOrder: (state, action: PayloadAction<Order>) => {
      state.orders.unshift(action.payload);
    },
    updateOrderInState: (state, action: PayloadAction<Order>) => {
      const index = state.orders.findIndex(order => order._id === action.payload._id);
      if (index !== -1) {
        state.orders[index] = action.payload;
      }
      
      // Update kitchen orders if applicable
      const kitchenIndex = state.kitchenOrders.findIndex(order => order._id === action.payload._id);
      if (kitchenIndex !== -1) {
        if (['confirmed', 'preparing'].includes(action.payload.status)) {
          state.kitchenOrders[kitchenIndex] = action.payload;
        } else {
          state.kitchenOrders.splice(kitchenIndex, 1);
        }
      } else if (['confirmed', 'preparing'].includes(action.payload.status)) {
        state.kitchenOrders.push(action.payload);
      }
      
      // Update current order if it's the same
      if (state.currentOrder && state.currentOrder._id === action.payload._id) {
        state.currentOrder = action.payload;
      }
    },
    removeOrderFromState: (state, action: PayloadAction<string>) => {
      state.orders = state.orders.filter(order => order._id !== action.payload);
      state.kitchenOrders = state.kitchenOrders.filter(order => order._id !== action.payload);
      
      if (state.currentOrder && state.currentOrder._id === action.payload) {
        state.currentOrder = null;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch orders
      .addCase(fetchOrders.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orders = action.payload.orders || action.payload;
        state.error = null;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch order by ID
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.currentOrder = action.payload;
      })
      // Fetch orders by table
      .addCase(fetchOrdersByTable.fulfilled, (state, action) => {
        state.orders = action.payload;
      })
      // Fetch kitchen orders
      .addCase(fetchKitchenOrders.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchKitchenOrders.fulfilled, (state, action) => {
        state.isLoading = false;
        state.kitchenOrders = action.payload;
      })
      .addCase(fetchKitchenOrders.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Create order
      .addCase(createOrder.fulfilled, (state, action) => {
        state.orders.unshift(action.payload);
      })
      // Update order status
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const index = state.orders.findIndex(order => order._id === action.payload._id);
        if (index !== -1) {
          state.orders[index] = action.payload;
        }
        
        if (state.currentOrder && state.currentOrder._id === action.payload._id) {
          state.currentOrder = action.payload;
        }
      })
      // Update order item status
      .addCase(updateOrderItemStatus.fulfilled, (state, action) => {
        const index = state.orders.findIndex(order => order._id === action.payload._id);
        if (index !== -1) {
          state.orders[index] = action.payload;
        }
        
        if (state.currentOrder && state.currentOrder._id === action.payload._id) {
          state.currentOrder = action.payload;
        }
      })
      // Cancel order
      .addCase(cancelOrder.fulfilled, (state, action) => {
        state.orders = state.orders.filter(order => order._id !== action.payload);
        state.kitchenOrders = state.kitchenOrders.filter(order => order._id !== action.payload);
        
        if (state.currentOrder && state.currentOrder._id === action.payload) {
          state.currentOrder = null;
        }
      });
  },
});

export const {
  setCurrentOrder,
  setFilters,
  clearFilters,
  clearError,
  addOrder,
  updateOrderInState,
  removeOrderFromState,
} = orderSlice.actions;

export default orderSlice.reducer;