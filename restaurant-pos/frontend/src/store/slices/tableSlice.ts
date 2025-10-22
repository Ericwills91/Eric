import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Table, PaginatedResponse } from '../../types';
import { tableService } from '../../services/tableService';

interface TableState {
  tables: Table[];
  currentTable: Table | null;
  isLoading: boolean;
  error: string | null;
  filters: {
    status: string | null;
    location: string | null;
  };
  pagination: {
    currentPage: number;
    totalPages: number;
    total: number;
  };
  stats: {
    totalTables: number;
    availableTables: number;
    occupiedTables: number;
    reservedTables: number;
    cleaningTables: number;
    occupancyRate: number;
  };
}

const initialState: TableState = {
  tables: [],
  currentTable: null,
  isLoading: false,
  error: null,
  filters: {
    status: null,
    location: null,
  },
  pagination: {
    currentPage: 1,
    totalPages: 1,
    total: 0,
  },
  stats: {
    totalTables: 0,
    availableTables: 0,
    occupiedTables: 0,
    reservedTables: 0,
    cleaningTables: 0,
    occupancyRate: 0,
  },
};

// Async thunks
export const fetchTables = createAsyncThunk(
  'tables/fetchTables',
  async (params: {
    status?: string;
    location?: string;
    page?: number;
    limit?: number;
  } = {}, { rejectWithValue }) => {
    try {
      const response = await tableService.getTables(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch tables');
    }
  }
);

export const fetchTable = createAsyncThunk(
  'tables/fetchTable',
  async (tableNumber: string, { rejectWithValue }) => {
    try {
      const response = await tableService.getTable(tableNumber);
      return response.table;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch table');
    }
  }
);

export const createTable = createAsyncThunk(
  'tables/createTable',
  async (tableData: {
    tableNumber: string;
    capacity: number;
    location: string;
  }, { rejectWithValue }) => {
    try {
      const response = await tableService.createTable(tableData);
      return response.table;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create table');
    }
  }
);

export const updateTable = createAsyncThunk(
  'tables/updateTable',
  async ({ id, data }: {
    id: string;
    data: {
      capacity?: number;
      location?: string;
      status?: string;
      assignedWaiter?: string;
    };
  }, { rejectWithValue }) => {
    try {
      const response = await tableService.updateTable(id, data);
      return response.table;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update table');
    }
  }
);

export const startTableSession = createAsyncThunk(
  'tables/startTableSession',
  async ({ tableNumber, customerCount }: {
    tableNumber: string;
    customerCount: number;
  }, { rejectWithValue }) => {
    try {
      const response = await tableService.startSession(tableNumber, customerCount);
      return { tableNumber, sessionId: response.sessionId, customerCount };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to start table session');
    }
  }
);

export const endTableSession = createAsyncThunk(
  'tables/endTableSession',
  async (tableNumber: string, { rejectWithValue }) => {
    try {
      const response = await tableService.endSession(tableNumber);
      return response.table;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to end table session');
    }
  }
);

export const updateTableStatus = createAsyncThunk(
  'tables/updateTableStatus',
  async ({ tableNumber, status }: {
    tableNumber: string;
    status: string;
  }, { rejectWithValue }) => {
    try {
      const response = await tableService.updateTableStatus(tableNumber, status);
      return response.table;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update table status');
    }
  }
);

export const fetchTableQRCode = createAsyncThunk(
  'tables/fetchTableQRCode',
  async (tableNumber: string, { rejectWithValue }) => {
    try {
      const response = await tableService.getTableQRCode(tableNumber);
      return { tableNumber, qrCode: response.qrCode, url: response.url };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch QR code');
    }
  }
);

export const fetchTableStats = createAsyncThunk(
  'tables/fetchTableStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await tableService.getTableStats();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch table stats');
    }
  }
);

const tableSlice = createSlice({
  name: 'tables',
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
    clearCurrentTable: (state) => {
      state.currentTable = null;
    },
    updateTableInList: (state, action: PayloadAction<Table>) => {
      const index = state.tables.findIndex(table => table._id === action.payload._id);
      if (index !== -1) {
        state.tables[index] = action.payload;
      }
      if (state.currentTable?._id === action.payload._id) {
        state.currentTable = action.payload;
      }
    },
    updateTableStatusInList: (state, action: PayloadAction<{
      tableNumber: string;
      status: string;
    }>) => {
      const table = state.tables.find(t => t.tableNumber === action.payload.tableNumber);
      if (table) {
        table.status = action.payload.status as any;
      }
      if (state.currentTable?.tableNumber === action.payload.tableNumber) {
        state.currentTable.status = action.payload.status as any;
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
        state.tables = action.payload.tables || [];
        state.pagination = {
          currentPage: action.payload.currentPage,
          totalPages: action.payload.totalPages,
          total: action.payload.total,
        };
      })
      .addCase(fetchTables.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch single table
      .addCase(fetchTable.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTable.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentTable = action.payload;
      })
      .addCase(fetchTable.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Create table
      .addCase(createTable.fulfilled, (state, action) => {
        state.tables.unshift(action.payload);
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
      // Start table session
      .addCase(startTableSession.fulfilled, (state, action) => {
        const table = state.tables.find(t => t.tableNumber === action.payload.tableNumber);
        if (table) {
          table.status = 'occupied';
          table.currentSession = {
            sessionId: action.payload.sessionId,
            startTime: new Date().toISOString(),
            customerCount: action.payload.customerCount,
          };
        }
      })
      // End table session
      .addCase(endTableSession.fulfilled, (state, action) => {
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
      // Fetch table stats
      .addCase(fetchTableStats.fulfilled, (state, action) => {
        state.stats = action.payload;
      });
  },
});

export const {
  setFilters,
  clearFilters,
  clearError,
  clearCurrentTable,
  updateTableInList,
  updateTableStatusInList,
} = tableSlice.actions;

export default tableSlice.reducer;