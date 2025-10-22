import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '../../services/api';
import { InventoryItem, ApiResponse } from '../../types';

interface InventoryState {
  items: InventoryItem[];
  lowStockItems: InventoryItem[];
  loading: boolean;
  error: string | null;
}

const initialState: InventoryState = {
  items: [],
  lowStockItems: [],
  loading: false,
  error: null,
};

// Async thunks
export const fetchInventoryItems = createAsyncThunk(
  'inventory/fetchInventoryItems',
  async (params: { category?: string; lowStock?: boolean; search?: string } = {}, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<InventoryItem[]>>('/inventory', { params });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch inventory items');
    }
  }
);

export const fetchLowStockItems = createAsyncThunk(
  'inventory/fetchLowStockItems',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<InventoryItem[]>>('/inventory/low-stock');
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch low stock items');
    }
  }
);

export const fetchInventoryItem = createAsyncThunk(
  'inventory/fetchInventoryItem',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<InventoryItem>>(`/inventory/${id}`);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch inventory item');
    }
  }
);

export const createInventoryItem = createAsyncThunk(
  'inventory/createInventoryItem',
  async (itemData: Partial<InventoryItem>, { rejectWithValue }) => {
    try {
      const response = await api.post<ApiResponse<InventoryItem>>('/inventory', itemData);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create inventory item');
    }
  }
);

export const updateInventoryItem = createAsyncThunk(
  'inventory/updateInventoryItem',
  async ({ id, data }: { id: string; data: Partial<InventoryItem> }, { rejectWithValue }) => {
    try {
      const response = await api.put<ApiResponse<InventoryItem>>(`/inventory/${id}`, data);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update inventory item');
    }
  }
);

export const updateStock = createAsyncThunk(
  'inventory/updateStock',
  async ({ id, quantity, operation }: {
    id: string;
    quantity: number;
    operation: 'add' | 'subtract' | 'set';
  }, { rejectWithValue }) => {
    try {
      const response = await api.put<ApiResponse<InventoryItem>>(`/inventory/${id}/stock`, {
        quantity,
        operation,
      });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update stock');
    }
  }
);

export const deleteInventoryItem = createAsyncThunk(
  'inventory/deleteInventoryItem',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/inventory/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete inventory item');
    }
  }
);

const inventorySlice = createSlice({
  name: 'inventory',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    updateItemInList: (state, action: PayloadAction<InventoryItem>) => {
      const index = state.items.findIndex(item => item._id === action.payload._id);
      if (index !== -1) {
        state.items[index] = action.payload;
      }
    },
    removeItemFromList: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(item => item._id !== action.payload);
    },
    addLowStockItem: (state, action: PayloadAction<InventoryItem>) => {
      const existingIndex = state.lowStockItems.findIndex(item => item._id === action.payload._id);
      if (existingIndex === -1) {
        state.lowStockItems.push(action.payload);
      }
    },
    removeLowStockItem: (state, action: PayloadAction<string>) => {
      state.lowStockItems = state.lowStockItems.filter(item => item._id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch inventory items
      .addCase(fetchInventoryItems.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInventoryItems.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchInventoryItems.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Fetch low stock items
      .addCase(fetchLowStockItems.fulfilled, (state, action) => {
        state.lowStockItems = action.payload;
      })
      // Create inventory item
      .addCase(createInventoryItem.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createInventoryItem.fulfilled, (state, action) => {
        state.loading = false;
        state.items.push(action.payload);
        if (action.payload.isLowStock) {
          state.lowStockItems.push(action.payload);
        }
      })
      .addCase(createInventoryItem.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Update inventory item
      .addCase(updateInventoryItem.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item._id === action.payload._id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        
        // Update low stock items
        const lowStockIndex = state.lowStockItems.findIndex(item => item._id === action.payload._id);
        if (action.payload.isLowStock) {
          if (lowStockIndex === -1) {
            state.lowStockItems.push(action.payload);
          } else {
            state.lowStockItems[lowStockIndex] = action.payload;
          }
        } else {
          state.lowStockItems = state.lowStockItems.filter(item => item._id !== action.payload._id);
        }
      })
      // Update stock
      .addCase(updateStock.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item._id === action.payload._id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        
        // Update low stock items
        const lowStockIndex = state.lowStockItems.findIndex(item => item._id === action.payload._id);
        if (action.payload.isLowStock) {
          if (lowStockIndex === -1) {
            state.lowStockItems.push(action.payload);
          } else {
            state.lowStockItems[lowStockIndex] = action.payload;
          }
        } else {
          state.lowStockItems = state.lowStockItems.filter(item => item._id !== action.payload._id);
        }
      })
      // Delete inventory item
      .addCase(deleteInventoryItem.fulfilled, (state, action) => {
        state.items = state.items.filter(item => item._id !== action.payload);
        state.lowStockItems = state.lowStockItems.filter(item => item._id !== action.payload);
      });
  },
});

export const {
  clearError,
  updateItemInList,
  removeItemFromList,
  addLowStockItem,
  removeLowStockItem,
} = inventorySlice.actions;

export default inventorySlice.reducer;