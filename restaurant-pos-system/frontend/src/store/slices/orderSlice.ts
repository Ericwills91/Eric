import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '../../services/api';
import { Order, ApiResponse } from '../../types';

interface OrderState {
  orders: Order[];
  activeOrders: Order[];
  currentOrder: Order | null;
  loading: boolean;
  error: string | null;
}

const initialState: OrderState = {
  orders: [],
  activeOrders: [],
  currentOrder: null,
  loading: false,
  error: null,
};

// Async thunks
export const fetchOrders = createAsyncThunk(
  'order/fetchOrders',
  async (params: { status?: string; table?: string; date?: string; limit?: number } = {}, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<Order[]>>('/orders', { params });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch orders');
    }
  }
);

export const fetchActiveOrders = createAsyncThunk(
  'order/fetchActiveOrders',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<Order[]>>('/orders/active');
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch active orders');
    }
  }
);

export const fetchOrder = createAsyncThunk(
  'order/fetchOrder',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<Order>>(`/orders/${id}`);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch order');
    }
  }
);

export const createOrder = createAsyncThunk(
  'order/createOrder',
  async (orderData: {
    table: string;
    items: any[];
    customerNotes?: string;
  }, { rejectWithValue }) => {
    try {
      const response = await api.post<ApiResponse<Order>>('/orders', orderData);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create order');
    }
  }
);

export const updateOrderStatus = createAsyncThunk(
  'order/updateOrderStatus',
  async ({ id, status, waiterNotes, kitchenNotes }: {
    id: string;
    status: string;
    waiterNotes?: string;
    kitchenNotes?: string;
  }, { rejectWithValue }) => {
    try {
      const response = await api.put<ApiResponse<Order>>(`/orders/${id}/status`, {
        status,
        waiterNotes,
        kitchenNotes,
      });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update order status');
    }
  }
);

export const updatePaymentStatus = createAsyncThunk(
  'order/updatePaymentStatus',
  async ({ id, paymentStatus, paymentMethod }: {
    id: string;
    paymentStatus: string;
    paymentMethod: string;
  }, { rejectWithValue }) => {
    try {
      const response = await api.put<ApiResponse<Order>>(`/orders/${id}/payment`, {
        paymentStatus,
        paymentMethod,
      });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update payment status');
    }
  }
);

export const cancelOrder = createAsyncThunk(
  'order/cancelOrder',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/orders/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to cancel order');
    }
  }
);

const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    setCurrentOrder: (state, action: PayloadAction<Order | null>) => {
      state.currentOrder = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    addOrder: (state, action: PayloadAction<Order>) => {
      state.orders.unshift(action.payload);
      state.activeOrders.unshift(action.payload);
    },
    updateOrder: (state, action: PayloadAction<Order>) => {
      const index = state.orders.findIndex(order => order._id === action.payload._id);
      if (index !== -1) {
        state.orders[index] = action.payload;
      }
      
      const activeIndex = state.activeOrders.findIndex(order => order._id === action.payload._id);
      if (activeIndex !== -1) {
        state.activeOrders[activeIndex] = action.payload;
      }
      
      // Remove from active orders if completed or cancelled
      if (['completed', 'cancelled'].includes(action.payload.status)) {
        state.activeOrders = state.activeOrders.filter(order => order._id !== action.payload._id);
      }
    },
    removeOrder: (state, action: PayloadAction<string>) => {
      state.orders = state.orders.filter(order => order._id !== action.payload);
      state.activeOrders = state.activeOrders.filter(order => order._id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch orders
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Fetch active orders
      .addCase(fetchActiveOrders.fulfilled, (state, action) => {
        state.activeOrders = action.payload;
      })
      // Fetch single order
      .addCase(fetchOrder.fulfilled, (state, action) => {
        state.currentOrder = action.payload;
      })
      // Create order
      .addCase(createOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.orders.unshift(action.payload);
        state.activeOrders.unshift(action.payload);
        state.currentOrder = action.payload;
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Update order status
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const index = state.orders.findIndex(order => order._id === action.payload._id);
        if (index !== -1) {
          state.orders[index] = action.payload;
        }
        
        const activeIndex = state.activeOrders.findIndex(order => order._id === action.payload._id);
        if (activeIndex !== -1) {
          state.activeOrders[activeIndex] = action.payload;
        }
        
        // Remove from active orders if completed or cancelled
        if (['completed', 'cancelled'].includes(action.payload.status)) {
          state.activeOrders = state.activeOrders.filter(order => order._id !== action.payload._id);
        }
      })
      // Update payment status
      .addCase(updatePaymentStatus.fulfilled, (state, action) => {
        const index = state.orders.findIndex(order => order._id === action.payload._id);
        if (index !== -1) {
          state.orders[index] = action.payload;
        }
        
        const activeIndex = state.activeOrders.findIndex(order => order._id === action.payload._id);
        if (activeIndex !== -1) {
          state.activeOrders[activeIndex] = action.payload;
        }
      })
      // Cancel order
      .addCase(cancelOrder.fulfilled, (state, action) => {
        state.orders = state.orders.filter(order => order._id !== action.payload);
        state.activeOrders = state.activeOrders.filter(order => order._id !== action.payload);
      });
  },
});

export const {
  setCurrentOrder,
  clearError,
  addOrder,
  updateOrder,
  removeOrder,
} = orderSlice.actions;

export default orderSlice.reducer;