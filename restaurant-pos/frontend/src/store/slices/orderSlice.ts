import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Order, PaginatedResponse } from '../../types';
import { orderService } from '../../services/orderService';

interface OrderState {
  orders: Order[];
  currentOrder: Order | null;
  kitchenQueue: Order[];
  tableOrders: Order[];
  isLoading: boolean;
  error: string | null;
  filters: {
    status: string | null;
    tableNumber: string | null;
    date: string | null;
  };
  pagination: {
    currentPage: number;
    totalPages: number;
    total: number;
  };
}

const initialState: OrderState = {
  orders: [],
  currentOrder: null,
  kitchenQueue: [],
  tableOrders: [],
  isLoading: false,
  error: null,
  filters: {
    status: null,
    tableNumber: null,
    date: null,
  },
  pagination: {
    currentPage: 1,
    totalPages: 1,
    total: 0,
  },
};

// Async thunks
export const createOrder = createAsyncThunk(
  'orders/createOrder',
  async (orderData: {
    tableNumber: string;
    sessionId: string;
    items: any[];
    customerCount: number;
    specialInstructions?: string;
  }, { rejectWithValue }) => {
    try {
      const response = await orderService.createOrder(orderData);
      return response.order;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create order');
    }
  }
);

export const fetchOrders = createAsyncThunk(
  'orders/fetchOrders',
  async (params: {
    status?: string | string[];
    tableNumber?: string;
    date?: string;
    page?: number;
    limit?: number;
  } = {}, { rejectWithValue }) => {
    try {
      const response = await orderService.getOrders(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch orders');
    }
  }
);

export const fetchOrder = createAsyncThunk(
  'orders/fetchOrder',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await orderService.getOrder(id);
      return response.order;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch order');
    }
  }
);

export const updateOrderStatus = createAsyncThunk(
  'orders/updateOrderStatus',
  async ({ id, status, itemStatuses }: {
    id: string;
    status?: string;
    itemStatuses?: Array<{ itemId: string; status: string }>;
  }, { rejectWithValue }) => {
    try {
      const response = await orderService.updateOrderStatus(id, { status, itemStatuses });
      return response.order;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update order status');
    }
  }
);

export const fetchTableOrders = createAsyncThunk(
  'orders/fetchTableOrders',
  async ({ tableNumber, sessionId }: { tableNumber: string; sessionId: string }, { rejectWithValue }) => {
    try {
      const response = await orderService.getTableOrders(tableNumber, sessionId);
      return response.orders;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch table orders');
    }
  }
);

export const fetchKitchenQueue = createAsyncThunk(
  'orders/fetchKitchenQueue',
  async (status: string[] = ['confirmed', 'preparing'], { rejectWithValue }) => {
    try {
      const response = await orderService.getKitchenQueue(status);
      return response.orders;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch kitchen queue');
    }
  }
);

export const updatePaymentStatus = createAsyncThunk(
  'orders/updatePaymentStatus',
  async ({ id, paymentMethod, paymentStatus }: {
    id: string;
    paymentMethod: string;
    paymentStatus: string;
  }, { rejectWithValue }) => {
    try {
      const response = await orderService.updatePaymentStatus(id, { paymentMethod, paymentStatus });
      return response.order;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update payment status');
    }
  }
);

export const addOrderFeedback = createAsyncThunk(
  'orders/addOrderFeedback',
  async ({ id, rating, feedback }: {
    id: string;
    rating: number;
    feedback?: string;
  }, { rejectWithValue }) => {
    try {
      const response = await orderService.addFeedback(id, { rating, feedback });
      return response.order;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add feedback');
    }
  }
);

export const toggleRushOrder = createAsyncThunk(
  'orders/toggleRushOrder',
  async ({ id, isRushOrder }: { id: string; isRushOrder: boolean }, { rejectWithValue }) => {
    try {
      const response = await orderService.toggleRushOrder(id, isRushOrder);
      return response.order;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update rush status');
    }
  }
);

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<Partial<typeof initialState.filters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = initialState.filters;
    },
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentOrder: (state) => {
      state.currentOrder = null;
    },
    updateOrderInList: (state, action: PayloadAction<Order>) => {
      const index = state.orders.findIndex(order => order._id === action.payload._id);
      if (index !== -1) {
        state.orders[index] = action.payload;
      }
      
      // Update in kitchen queue if present
      const kitchenIndex = state.kitchenQueue.findIndex(order => order._id === action.payload._id);
      if (kitchenIndex !== -1) {
        state.kitchenQueue[kitchenIndex] = action.payload;
      }
      
      // Update in table orders if present
      const tableIndex = state.tableOrders.findIndex(order => order._id === action.payload._id);
      if (tableIndex !== -1) {
        state.tableOrders[tableIndex] = action.payload;
      }
      
      // Update current order if it's the same
      if (state.currentOrder?._id === action.payload._id) {
        state.currentOrder = action.payload;
      }
    },
    addNewOrder: (state, action: PayloadAction<Order>) => {
      state.orders.unshift(action.payload);
      
      // Add to kitchen queue if status is confirmed or preparing
      if (['confirmed', 'preparing'].includes(action.payload.status)) {
        state.kitchenQueue.unshift(action.payload);
      }
    },
    removeOrderFromKitchenQueue: (state, action: PayloadAction<string>) => {
      state.kitchenQueue = state.kitchenQueue.filter(order => order._id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      // Create order
      .addCase(createOrder.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orders.unshift(action.payload);
        state.currentOrder = action.payload;
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch orders
      .addCase(fetchOrders.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.isLoading = false;
        state.orders = action.payload.orders || [];
        state.pagination = {
          currentPage: action.payload.currentPage,
          totalPages: action.payload.totalPages,
          total: action.payload.total,
        };
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch single order
      .addCase(fetchOrder.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchOrder.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentOrder = action.payload;
      })
      .addCase(fetchOrder.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Update order status
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const index = state.orders.findIndex(order => order._id === action.payload._id);
        if (index !== -1) {
          state.orders[index] = action.payload;
        }
        if (state.currentOrder?._id === action.payload._id) {
          state.currentOrder = action.payload;
        }
      })
      // Fetch table orders
      .addCase(fetchTableOrders.fulfilled, (state, action) => {
        state.tableOrders = action.payload;
      })
      // Fetch kitchen queue
      .addCase(fetchKitchenQueue.fulfilled, (state, action) => {
        state.kitchenQueue = action.payload;
      })
      // Update payment status
      .addCase(updatePaymentStatus.fulfilled, (state, action) => {
        const index = state.orders.findIndex(order => order._id === action.payload._id);
        if (index !== -1) {
          state.orders[index] = action.payload;
        }
        if (state.currentOrder?._id === action.payload._id) {
          state.currentOrder = action.payload;
        }
      })
      // Add feedback
      .addCase(addOrderFeedback.fulfilled, (state, action) => {
        const index = state.orders.findIndex(order => order._id === action.payload._id);
        if (index !== -1) {
          state.orders[index] = action.payload;
        }
        if (state.currentOrder?._id === action.payload._id) {
          state.currentOrder = action.payload;
        }
      })
      // Toggle rush order
      .addCase(toggleRushOrder.fulfilled, (state, action) => {
        const index = state.orders.findIndex(order => order._id === action.payload._id);
        if (index !== -1) {
          state.orders[index] = action.payload;
        }
        const kitchenIndex = state.kitchenQueue.findIndex(order => order._id === action.payload._id);
        if (kitchenIndex !== -1) {
          state.kitchenQueue[kitchenIndex] = action.payload;
        }
        if (state.currentOrder?._id === action.payload._id) {
          state.currentOrder = action.payload;
        }
      });
  },
});

export const {
  setFilters,
  clearFilters,
  clearError,
  clearCurrentOrder,
  updateOrderInList,
  addNewOrder,
  removeOrderFromKitchenQueue,
} = orderSlice.actions;

export default orderSlice.reducer;