import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { MenuItem, PaginatedResponse } from '../../types';
import { menuService } from '../../services/menuService';

interface MenuState {
  items: MenuItem[];
  categories: string[];
  popularItems: MenuItem[];
  currentItem: MenuItem | null;
  isLoading: boolean;
  error: string | null;
  filters: {
    category: string | null;
    search: string;
    available: boolean;
  };
  pagination: {
    currentPage: number;
    totalPages: number;
    total: number;
  };
}

const initialState: MenuState = {
  items: [],
  categories: [],
  popularItems: [],
  currentItem: null,
  isLoading: false,
  error: null,
  filters: {
    category: null,
    search: '',
    available: true,
  },
  pagination: {
    currentPage: 1,
    totalPages: 1,
    total: 0,
  },
};

// Async thunks
export const fetchMenuItems = createAsyncThunk(
  'menu/fetchMenuItems',
  async (params: {
    category?: string;
    search?: string;
    available?: boolean;
    page?: number;
    limit?: number;
  } = {}, { rejectWithValue }) => {
    try {
      const response = await menuService.getMenuItems(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch menu items');
    }
  }
);

export const fetchMenuCategories = createAsyncThunk(
  'menu/fetchMenuCategories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await menuService.getCategories();
      return response.categories;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch categories');
    }
  }
);

export const fetchPopularItems = createAsyncThunk(
  'menu/fetchPopularItems',
  async (limit: number = 10, { rejectWithValue }) => {
    try {
      const response = await menuService.getPopularItems(limit);
      return response.popularItems;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch popular items');
    }
  }
);

export const fetchMenuItem = createAsyncThunk(
  'menu/fetchMenuItem',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await menuService.getMenuItem(id);
      return response.menuItem;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch menu item');
    }
  }
);

export const createMenuItem = createAsyncThunk(
  'menu/createMenuItem',
  async (menuItemData: FormData, { rejectWithValue }) => {
    try {
      const response = await menuService.createMenuItem(menuItemData);
      return response.menuItem;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create menu item');
    }
  }
);

export const updateMenuItem = createAsyncThunk(
  'menu/updateMenuItem',
  async ({ id, data }: { id: string; data: FormData }, { rejectWithValue }) => {
    try {
      const response = await menuService.updateMenuItem(id, data);
      return response.menuItem;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update menu item');
    }
  }
);

export const toggleMenuItemAvailability = createAsyncThunk(
  'menu/toggleAvailability',
  async ({ id, isAvailable }: { id: string; isAvailable: boolean }, { rejectWithValue }) => {
    try {
      const response = await menuService.toggleAvailability(id, isAvailable);
      return response.menuItem;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update availability');
    }
  }
);

export const rateMenuItem = createAsyncThunk(
  'menu/rateMenuItem',
  async ({ id, rating }: { id: string; rating: number }, { rejectWithValue }) => {
    try {
      const response = await menuService.rateMenuItem(id, rating);
      return { id, ratings: response.ratings };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to rate menu item');
    }
  }
);

const menuSlice = createSlice({
  name: 'menu',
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
    clearCurrentItem: (state) => {
      state.currentItem = null;
    },
    updateMenuItemInList: (state, action: PayloadAction<MenuItem>) => {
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
        state.items = action.payload.menuItems || [];
        state.categories = action.payload.categories || [];
        state.pagination = {
          currentPage: action.payload.currentPage,
          totalPages: action.payload.totalPages,
          total: action.payload.total,
        };
      })
      .addCase(fetchMenuItems.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch categories
      .addCase(fetchMenuCategories.fulfilled, (state, action) => {
        state.categories = action.payload.map((cat: any) => cat._id);
      })
      // Fetch popular items
      .addCase(fetchPopularItems.fulfilled, (state, action) => {
        state.popularItems = action.payload;
      })
      // Fetch single menu item
      .addCase(fetchMenuItem.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMenuItem.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentItem = action.payload;
      })
      .addCase(fetchMenuItem.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Create menu item
      .addCase(createMenuItem.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      // Update menu item
      .addCase(updateMenuItem.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item._id === action.payload._id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        if (state.currentItem?._id === action.payload._id) {
          state.currentItem = action.payload;
        }
      })
      // Toggle availability
      .addCase(toggleMenuItemAvailability.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item._id === action.payload._id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
        if (state.currentItem?._id === action.payload._id) {
          state.currentItem = action.payload;
        }
      })
      // Rate menu item
      .addCase(rateMenuItem.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item._id === action.payload.id);
        if (index !== -1) {
          state.items[index].ratings = action.payload.ratings;
        }
        if (state.currentItem?._id === action.payload.id) {
          state.currentItem.ratings = action.payload.ratings;
        }
      });
  },
});

export const {
  setFilters,
  clearFilters,
  clearError,
  clearCurrentItem,
  updateMenuItemInList,
} = menuSlice.actions;

export default menuSlice.reducer;