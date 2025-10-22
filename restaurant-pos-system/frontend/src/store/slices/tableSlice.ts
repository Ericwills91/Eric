import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Table } from '../../types';
import apiService from '../../services/api';

interface TableState {
  tables: Table[];
  currentTable: Table | null;
  isLoading: boolean;
  error: string | null;
  filters: {
    status: string[];
    waiter: string | null;
  };
}

const initialState: TableState = {
  tables: [],
  currentTable: null,
  isLoading: false,
  error: null,
  filters: {
    status: [],
    waiter: null,
  },
};

// Async thunks
export const fetchTables = createAsyncThunk(
  'tables/fetchTables',
  async (params: any = {}, { rejectWithValue }) => {
    try {
      const response = await apiService.tables.getAll(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch tables');
    }
  }
);

export const fetchTableById = createAsyncThunk(
  'tables/fetchById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await apiService.tables.getById(id);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch table');
    }
  }
);

export const fetchTableByQR = createAsyncThunk(
  'tables/fetchByQR',
  async (qrCode: string, { rejectWithValue }) => {
    try {
      const response = await apiService.tables.getByQR(qrCode);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Invalid QR code');
    }
  }
);

export const createTable = createAsyncThunk(
  'tables/createTable',
  async (tableData: any, { rejectWithValue }) => {
    try {
      const response = await apiService.tables.create(tableData);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create table');
    }
  }
);

export const updateTable = createAsyncThunk(
  'tables/updateTable',
  async ({ id, data }: { id: string; data: any }, { rejectWithValue }) => {
    try {
      const response = await apiService.tables.update(id, data);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update table');
    }
  }
);

export const updateTableStatus = createAsyncThunk(
  'tables/updateStatus',
  async ({ id, status }: { id: string; status: string }, { rejectWithValue }) => {
    try {
      const response = await apiService.tables.updateStatus(id, status);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update table status');
    }
  }
);

export const assignWaiter = createAsyncThunk(
  'tables/assignWaiter',
  async ({ id, waiterId }: { id: string; waiterId: string }, { rejectWithValue }) => {
    try {
      const response = await apiService.tables.assignWaiter(id, waiterId);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to assign waiter');
    }
  }
);

export const generateQRCode = createAsyncThunk(
  'tables/generateQR',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await apiService.tables.generateQR(id);
      return { tableId: id, ...response };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to generate QR code');
    }
  }
);

export const requestAssistance = createAsyncThunk(
  'tables/requestAssistance',
  async ({ id, data }: { id: string; data: any }, { rejectWithValue }) => {
    try {
      const response = await apiService.tables.requestAssistance(id, data);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to request assistance');
    }
  }
);

export const requestBill = createAsyncThunk(
  'tables/requestBill',
  async ({ id, data }: { id: string; data: any }, { rejectWithValue }) => {
    try {
      const response = await apiService.tables.requestBill(id, data);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to request bill');
    }
  }
);

export const deleteTable = createAsyncThunk(
  'tables/deleteTable',
  async (id: string, { rejectWithValue }) => {
    try {
      await apiService.tables.delete(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete table');
    }
  }
);

const tableSlice = createSlice({
  name: 'tables',
  initialState,
  reducers: {
    setCurrentTable: (state, action: PayloadAction<Table | null>) => {
      state.currentTable = action.payload;
    },
    setFilters: (state, action: PayloadAction<Partial<TableState['filters']>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = {
        status: [],
        waiter: null,
      };
    },
    clearError: (state) => {
      state.error = null;
    },
    updateTableInState: (state, action: PayloadAction<Table>) => {
      const index = state.tables.findIndex(table => table._id === action.payload._id);
      if (index !== -1) {
        state.tables[index] = action.payload;
      }
      
      if (state.currentTable && state.currentTable._id === action.payload._id) {
        state.currentTable = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch tables
      .addCase(fetchTables.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTables.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tables = action.payload;
        state.error = null;
      })
      .addCase(fetchTables.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch table by ID
      .addCase(fetchTableById.fulfilled, (state, action) => {
        state.currentTable = action.payload;
      })
      // Fetch table by QR
      .addCase(fetchTableByQR.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTableByQR.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentTable = action.payload;
        state.error = null;
      })
      .addCase(fetchTableByQR.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Create table
      .addCase(createTable.fulfilled, (state, action) => {
        state.tables.push(action.payload);
      })
      // Update table
      .addCase(updateTable.fulfilled, (state, action) => {
        const index = state.tables.findIndex(table => table._id === action.payload._id);
        if (index !== -1) {
          state.tables[index] = action.payload;
        }
        
        if (state.currentTable && state.currentTable._id === action.payload._id) {
          state.currentTable = action.payload;
        }
      })
      // Update table status
      .addCase(updateTableStatus.fulfilled, (state, action) => {
        const index = state.tables.findIndex(table => table._id === action.payload._id);
        if (index !== -1) {
          state.tables[index] = action.payload;
        }
        
        if (state.currentTable && state.currentTable._id === action.payload._id) {
          state.currentTable = action.payload;
        }
      })
      // Assign waiter
      .addCase(assignWaiter.fulfilled, (state, action) => {
        const index = state.tables.findIndex(table => table._id === action.payload._id);
        if (index !== -1) {
          state.tables[index] = action.payload;
        }
        
        if (state.currentTable && state.currentTable._id === action.payload._id) {
          state.currentTable = action.payload;
        }
      })
      // Delete table
      .addCase(deleteTable.fulfilled, (state, action) => {
        state.tables = state.tables.filter(table => table._id !== action.payload);
        
        if (state.currentTable && state.currentTable._id === action.payload) {
          state.currentTable = null;
        }
      });
  },
});

export const {
  setCurrentTable,
  setFilters,
  clearFilters,
  clearError,
  updateTableInState,
} = tableSlice.actions;

export default tableSlice.reducer;