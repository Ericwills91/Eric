import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { MenuItem } from '../../types';
import apiService from '../../services/api';

interface MenuState {
  items: MenuItem[];
  categories: string[];
  currentCategory: string | null;
  isLoading: boolean;
  error: string | null;
  searchTerm: string;
  filters: {
    available: boolean;
    dietary: string[];
    spiceLevel: string[];
  };
}

const initialState: MenuState = {
  items: [],
  categories: [],
  currentCategory: null,
  isLoading: false,
  error: null,
  searchTerm: '',
  filters: {
    available: true,
    dietary: [],
    spiceLevel: [],
  },
};

// Async thunks
export const fetchMenuItems = createAsyncThunk(
  'menu/fetchItems',
  async (params: any = {}, { rejectWithValue }) => {
    try {
      const response = await apiService.menu.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch menu items');
    }
  }
);

export const fetchMenuByCategory = createAsyncThunk(
  'menu/fetchByCategory',
  async (category: string, { rejectWithValue }) => {
    try {
      const response = await apiService.menu.getByCategory(category);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch menu items');
    }
  }
);

export const fetchCategories = createAsyncThunk(
  'menu/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiService.menu.getCategories();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch categories');
    }
  }
);

export const createMenuItem = createAsyncThunk(
  'menu/createItem',
  async (data: any, { rejectWithValue }) => {
    try {
      const response = await apiService.menu.create(data);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create menu item');
    }
  }
);

export const updateMenuItem = createAsyncThunk(
  'menu/updateItem',
  async ({ id, data }: { id: string; data: any }, { rejectWithValue }) => {
    try {
      const response = await apiService.menu.update(id, data);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update menu item');
    }
  }
);

export const deleteMenuItem = createAsyncThunk(
  'menu/deleteItem',
  async (id: string, { rejectWithValue }) => {
    try {
      await apiService.menu.delete(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete menu item');
    }
  }
);

export const toggleItemAvailability = createAsyncThunk(
  'menu/toggleAvailability',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await apiService.menu.toggleAvailability(id);
      return response.menuItem;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to toggle availability');
    }
  }
);

const menuSlice = createSlice({
  name: 'menu',
  initialState,
  reducers: {
    setCurrentCategory: (state, action: PayloadAction<string | null>) => {
      state.currentCategory = action.payload;
    },
    setSearchTerm: (state, action: PayloadAction<string>) => {
      state.searchTerm = action.payload;
    },
    setFilters: (state, action: PayloadAction<Partial<MenuState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = {
        available: true,
        dietary: [],
        spiceLevel: [],
      };
      state.searchTerm = '';
      state.currentCategory = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    updateItemInState: (state, action: PayloadAction<MenuItem>) => {
      const index = state.items.findIndex(item => item._id === action.payload._id);
      if (index !== -1) {
        state.items[index] = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch menu items
      .addCase(fetchMenuItems.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMenuItems.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload.menuItems || action.payload;
        state.error = null;
      })
      .addCase(fetchMenuItems.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch by category
      .addCase(fetchMenuByCategory.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMenuByCategory.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
        state.error = null;
      })
      .addCase(fetchMenuByCategory.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch categories
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload;
      })
      // Create menu item
      .addCase(createMenuItem.fulfilled, (state, action) => {
        state.items.push(action.payload);
      })
      // Update menu item
      .addCase(updateMenuItem.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item._id === action.payload._id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      // Delete menu item
      .addCase(deleteMenuItem.fulfilled, (state, action) => {
        state.items = state.items.filter(item => item._id !== action.payload);
      })
      // Toggle availability
      .addCase(toggleItemAvailability.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item._id === action.payload._id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      });
  },
});

export const {
  setCurrentCategory,
  setSearchTerm,
  setFilters,
  clearFilters,
  clearError,
  updateItemInState,
} = menuSlice.actions;

export default menuSlice.reducer;