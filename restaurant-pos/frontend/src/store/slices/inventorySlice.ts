import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { InventoryItem, PaginatedResponse } from '../../types';
import { inventoryService } from '../../services/inventoryService';

interface InventoryState {
  items: InventoryItem[];
  currentItem: InventoryItem | null;
  alerts: {
    lowStock: InventoryItem[];
    expiringSoon: InventoryItem[];
    expired: InventoryItem[];
    totalAlerts: number;
  };
  stats: {
    totalItems: number;
    lowStockItems: number;
    outOfStockItems: number;
    expiredItems: number;
    totalValue: number;
    categoryBreakdown: Array<{
      _id: string;
      count: number;
      totalValue: number;
    }>;
  };
  isLoading: boolean;
  error: string | null;
  filters: {
    category: string | null;
    status: string | null;
    search: string;
  };
  pagination: {
    currentPage: number;
    totalPages: number;
    total: number;
  };
}

const initialState: InventoryState = {
  items: [],
  currentItem: null,
  alerts: {
    lowStock: [],
    expiringSoon: [],
    expired: [],
    totalAlerts: 0,
  },
  stats: {
    totalItems: 0,
    lowStockItems: 0,
    outOfStockItems: 0,
    expiredItems: 0,
    totalValue: 0,
    categoryBreakdown: [],
  },
  isLoading: false,
  error: null,
  filters: {
    category: null,
    status: null,
    search: '',
  },
  pagination: {
    currentPage: 1,
    totalPages: 1,
    total: 0,
  },
};

// Async thunks
export const fetchInventoryItems = createAsyncThunk(
  'inventory/fetchInventoryItems',
  async (params: {
    category?: string;
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
  } = {}, { rejectWithValue }) => {
    try {
      const response = await inventoryService.getInventoryItems(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch inventory items');
    }
  }
);

export const fetchInventoryItem = createAsyncThunk(
  'inventory/fetchInventoryItem',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await inventoryService.getInventoryItem(id);
      return response.item;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch inventory item');
    }
  }
);

export const createInventoryItem = createAsyncThunk(
  'inventory/createInventoryItem',
  async (itemData: Partial<InventoryItem>, { rejectWithValue }) => {
    try {
      const response = await inventoryService.createInventoryItem(itemData);
      return response.item;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create inventory item');
    }
  }
);

export const updateInventoryItem = createAsyncThunk(
  'inventory/updateInventoryItem',
  async ({ id, data }: { id: string; data: Partial<InventoryItem> }, { rejectWithValue }) => {
    try {
      const response = await inventoryService.updateInventoryItem(id, data);
      return response.item;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update inventory item');
    }
  }
);

export const updateStock = createAsyncThunk(
  'inventory/updateStock',
  async ({ id, type, quantity, reason }: {
    id: string;
    type: 'in' | 'out' | 'adjustment' | 'waste';
    quantity: number;
    reason?: string;
  }, { rejectWithValue }) => {
    try {
      const response = await inventoryService.updateStock(id, { type, quantity, reason });
      return response.item;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update stock');
    }
  }
);

export const fetchInventoryAlerts = createAsyncThunk(
  'inventory/fetchInventoryAlerts',
  async (_, { rejectWithValue }) => {
    try {
      const response = await inventoryService.getInventoryAlerts();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch inventory alerts');
    }
  }
);

export const fetchInventoryStats = createAsyncThunk(
  'inventory/fetchInventoryStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await inventoryService.getInventoryStats();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch inventory stats');
    }
  }
);

const inventorySlice = createSlice({
  name: 'inventory',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<Partial<typeof initialState.filters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = { category: null, status: null, search: '' };
    },
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentItem: (state) => {
      state.currentItem = null;
    },
    updateInventoryItemInList: (state, action: PayloadAction<InventoryItem>) => {
      const index = state.items.findIndex(item => item._id === action.payload._id);
      if (index !== -1) {
        state.items[index] = action.payload;
      }
      if (state.currentItem?._id === action.payload._id) {
        state.currentItem = action.payload;
      }
    },
    addInventoryAlert: (state, action: PayloadAction<{
      itemId: string;
      name: string;
      currentStock: number;
      minimumStock: number;
      alertType: string;
    }>) => {
      // Handle real-time inventory alerts
      state.alerts.totalAlerts += 1;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch inventory items
      .addCase(fetchInventoryItems.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchInventoryItems.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload.items || [];
        state.pagination = {
          currentPage: action.payload.currentPage,
          totalPages: action.payload.totalPages,
          total: action.payload.total,
        };
      })
      .addCase(fetchInventoryItems.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch single inventory item
      .addCase(fetchInventoryItem.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchInventoryItem.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentItem = action.payload;
      })
      .addCase(fetchInventoryItem.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Create inventory item
      .addCase(createInventoryItem.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      // Update inventory item
      .addCase(updateInventoryItem.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item._id === action.payload._id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        if (state.currentItem?._id === action.payload._id) {
          state.currentItem = action.payload;
        }
      })
      // Update stock
      .addCase(updateStock.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item._id === action.payload._id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        if (state.currentItem?._id === action.payload._id) {
          state.currentItem = action.payload;
        }
      })
      // Fetch inventory alerts
      .addCase(fetchInventoryAlerts.fulfilled, (state, action) => {
        state.alerts = action.payload;
      })
      // Fetch inventory stats
      .addCase(fetchInventoryStats.fulfilled, (state, action) => {
        state.stats = action.payload;
      });
  },
});

export const {
  setFilters,
  clearFilters,
  clearError,
  clearCurrentItem,
  updateInventoryItemInList,
  addInventoryAlert,
} = inventorySlice.actions;

export default inventorySlice.reducer;