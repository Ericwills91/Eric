import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/client';

export const fetchMenu = createAsyncThunk('menu/fetch', async () => {
  const { data } = await api.get('/menu');
  return data.items;
});

const slice = createSlice({
  name: 'menu',
  initialState: { items: [], status: 'idle' },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMenu.pending, (state) => { state.status = 'loading'; })
      .addCase(fetchMenu.fulfilled, (state, action) => { state.status = 'succeeded'; state.items = action.payload; })
      .addCase(fetchMenu.rejected, (state) => { state.status = 'failed'; });
  }
});

export default slice.reducer;
