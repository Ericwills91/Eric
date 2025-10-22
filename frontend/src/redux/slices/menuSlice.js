import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

const initialState = {
  menuItems: [],
  categories: ['Starters', 'Main Course', 'Drinks', 'Desserts', 'Specials', 'Sides', 'Beverages'],
  selectedCategory: 'All',
  isLoading: false,
  isError: false,
  message: '',
};

// Get all menu items
export const getMenuItems = createAsyncThunk('menu/getAll', async (filters, thunkAPI) => {
  try {
    let queryString = '';
    if (filters) {
      const params = new URLSearchParams(filters);
      queryString = `?${params.toString()}`;
    }
    const response = await api.get(`/menu${queryString}`);
    return response.data.menuItems;
  } catch (error) {
    const message = error.response?.data?.message || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

// Create menu item
export const createMenuItem = createAsyncThunk('menu/create', async (itemData, thunkAPI) => {
  try {
    const response = await api.post('/menu', itemData);
    return response.data.menuItem;
  } catch (error) {
    const message = error.response?.data?.message || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

// Update menu item
export const updateMenuItem = createAsyncThunk('menu/update', async ({ id, data }, thunkAPI) => {
  try {
    const response = await api.put(`/menu/${id}`, data);
    return response.data.menuItem;
  } catch (error) {
    const message = error.response?.data?.message || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

// Delete menu item
export const deleteMenuItem = createAsyncThunk('menu/delete', async (id, thunkAPI) => {
  try {
    await api.delete(`/menu/${id}`);
    return id;
  } catch (error) {
    const message = error.response?.data?.message || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

const menuSlice = createSlice({
  name: 'menu',
  initialState,
  reducers: {
    setCategory: (state, action) => {
      state.selectedCategory = action.payload;
    },
    resetMenu: (state) => {
      state.isError = false;
      state.message = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getMenuItems.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getMenuItems.fulfilled, (state, action) => {
        state.isLoading = false;
        state.menuItems = action.payload;
      })
      .addCase(getMenuItems.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(createMenuItem.fulfilled, (state, action) => {
        state.menuItems.push(action.payload);
      })
      .addCase(updateMenuItem.fulfilled, (state, action) => {
        const index = state.menuItems.findIndex(item => item._id === action.payload._id);
        if (index !== -1) {
          state.menuItems[index] = action.payload;
        }
      })
      .addCase(deleteMenuItem.fulfilled, (state, action) => {
        state.menuItems = state.menuItems.filter(item => item._id !== action.payload);
      });
  },
});

export const { setCategory, resetMenu } = menuSlice.actions;
export default menuSlice.reducer;
