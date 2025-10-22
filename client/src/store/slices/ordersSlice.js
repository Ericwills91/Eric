import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/client';

export const placeOrder = createAsyncThunk('orders/place', async ({ tableId, items }) => {
  const { data } = await api.post('/orders', { tableId, items });
  return data.order;
});

export const fetchOrders = createAsyncThunk('orders/fetch', async (params) => {
  const { data } = await api.get('/orders', { params });
  return data.orders;
});

export const updateOrderStatus = createAsyncThunk('orders/updateStatus', async ({ id, status }) => {
  const { data } = await api.patch(`/orders/${id}/status`, { status });
  return data.order;
});

const slice = createSlice({
  name: 'orders',
  initialState: { orders: [], status: 'idle' },
  reducers: {
    upsertOrder(state, action) {
      const order = action.payload;
      const idx = state.orders.findIndex((o) => o._id === order._id);
      if (idx >= 0) state.orders[idx] = order; else state.orders.unshift(order);
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.fulfilled, (state, action) => { state.orders.unshift(action.payload); })
      .addCase(fetchOrders.fulfilled, (state, action) => { state.orders = action.payload; });
  }
});

export const { upsertOrder } = slice.actions;
export default slice.reducer;
