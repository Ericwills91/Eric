import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api from '../../services/api';
import { Table, Order, ApiResponse } from '../../types';

interface TableState {
  tables: Table[];
  currentTable: Table | null;
  loading: boolean;
  error: string | null;
}

const initialState: TableState = {
  tables: [],
  currentTable: null,
  loading: false,
  error: null,
};

// Async thunks
export const fetchTables = createAsyncThunk(
  'table/fetchTables',
  async (params: { status?: string } = {}, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<Table[]>>('/tables', { params });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch tables');
    }
  }
);

export const fetchTable = createAsyncThunk(
  'table/fetchTable',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<Table>>(`/tables/${id}`);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch table');
    }
  }
);

export const createTable = createAsyncThunk(
  'table/createTable',
  async (tableData: { tableNumber: number; capacity: number; location?: string }, { rejectWithValue }) => {
    try {
      const response = await api.post<ApiResponse<Table>>('/tables', tableData);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create table');
    }
  }
);

export const updateTable = createAsyncThunk(
  'table/updateTable',
  async ({ id, data }: { id: string; data: Partial<Table> }, { rejectWithValue }) => {
    try {
      const response = await api.put<ApiResponse<Table>>(`/tables/${id}`, data);
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update table');
    }
  }
);

export const updateTableStatus = createAsyncThunk(
  'table/updateTableStatus',
  async ({ id, status }: { id: string; status: string }, { rejectWithValue }) => {
    try {
      const response = await api.put<ApiResponse<Table>>(`/tables/${id}/status`, { status });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update table status');
    }
  }
);

export const fetchTableOrders = createAsyncThunk(
  'table/fetchTableOrders',
  async ({ id, limit = 10, status }: { id: string; limit?: number; status?: string }, { rejectWithValue }) => {
    try {
      const response = await api.get<ApiResponse<Order[]>>(`/tables/${id}/orders`, {
        params: { limit, status }
      });
      return response.data.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch table orders');
    }
  }
);

export const deleteTable = createAsyncThunk(
  'table/deleteTable',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/tables/${id}`);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete table');
    }
  }
);

const tableSlice = createSlice({
  name: 'table',
  initialState,
  reducers: {
    setCurrentTable: (state, action: PayloadAction<Table | null>) => {
      state.currentTable = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    updateTableInList: (state, action: PayloadAction<Table>) => {
      const index = state.tables.findIndex(table => table._id === action.payload._id);
      if (index !== -1) {
        state.tables[index] = action.payload;
      }
    },
    removeTableFromList: (state, action: PayloadAction<string>) => {
      state.tables = state.tables.filter(table => table._id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch tables
      .addCase(fetchTables.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTables.fulfilled, (state, action) => {
        state.loading = false;
        state.tables = action.payload;
      })
      .addCase(fetchTables.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Fetch single table
      .addCase(fetchTable.fulfilled, (state, action) => {
        state.currentTable = action.payload;
      })
      // Create table
      .addCase(createTable.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createTable.fulfilled, (state, action) => {
        state.loading = false;
        state.tables.push(action.payload);
      })
      .addCase(createTable.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Update table
      .addCase(updateTable.fulfilled, (state, action) => {
        const index = state.tables.findIndex(table => table._id === action.payload._id);
        if (index !== -1) {
          state.tables[index] = action.payload;
        }
        if (state.currentTable?._id === action.payload._id) {
          state.currentTable = action.payload;
        }
      })
      // Update table status
      .addCase(updateTableStatus.fulfilled, (state, action) => {
        const index = state.tables.findIndex(table => table._id === action.payload._id);
        if (index !== -1) {
          state.tables[index] = action.payload;
        }
        if (state.currentTable?._id === action.payload._id) {
          state.currentTable = action.payload;
        }
      })
      // Delete table
      .addCase(deleteTable.fulfilled, (state, action) => {
        state.tables = state.tables.filter(table => table._id !== action.payload);
        if (state.currentTable?._id === action.payload) {
          state.currentTable = null;
        }
      });
  },
});

export const {
  setCurrentTable,
  clearError,
  updateTableInList,
  removeTableFromList,
} = tableSlice.actions;

export default tableSlice.reducer;