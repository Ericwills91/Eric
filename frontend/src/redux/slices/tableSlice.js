import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

const initialState = {
  tables: [],
  currentTable: null,
  isLoading: false,
  isError: false,
  message: '',
};

// Get all tables
export const getTables = createAsyncThunk('tables/getAll', async (filters, thunkAPI) => {
  try {
    let queryString = '';
    if (filters) {
      const params = new URLSearchParams(filters);
      queryString = `?${params.toString()}`;
    }
    const response = await api.get(`/tables${queryString}`);
    return response.data.tables;
  } catch (error) {
    const message = error.response?.data?.message || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

// Get table by QR code
export const getTableByQR = createAsyncThunk('tables/getByQR', async (qrCode, thunkAPI) => {
  try {
    const response = await api.get(`/tables/qr/${qrCode}`);
    return response.data.table;
  } catch (error) {
    const message = error.response?.data?.message || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

// Create table
export const createTable = createAsyncThunk('tables/create', async (tableData, thunkAPI) => {
  try {
    const response = await api.post('/tables', tableData);
    return response.data.table;
  } catch (error) {
    const message = error.response?.data?.message || error.message;
    return thunkAPI.rejectWithValue(message);
  }
});

const tableSlice = createSlice({
  name: 'tables',
  initialState,
  reducers: {
    setCurrentTable: (state, action) => {
      state.currentTable = action.payload;
    },
    resetTables: (state) => {
      state.isError = false;
      state.message = '';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getTables.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getTables.fulfilled, (state, action) => {
        state.isLoading = false;
        state.tables = action.payload;
      })
      .addCase(getTables.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(getTableByQR.fulfilled, (state, action) => {
        state.currentTable = action.payload;
      })
      .addCase(createTable.fulfilled, (state, action) => {
        state.tables.push(action.payload);
      });
  },
});

export const { setCurrentTable, resetTables } = tableSlice.actions;
export default tableSlice.reducer;
