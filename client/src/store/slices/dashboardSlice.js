import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchDashboardSummary } from '../../services/dashboardService.js';
import { logout } from './authSlice.js';

export const fetchDashboardSummaryThunk = createAsyncThunk(
  'dashboard/fetchSummary',
  async (_, { rejectWithValue, signal }) => {
    try {
      return await fetchDashboardSummary({ signal });
    } catch (error) {
      return rejectWithValue(
        error?.message || 'Failed to load dashboard summary.'
      );
    }
  }
);

const initialState = {
  summary: {
    totalItems: 0,
    lowStockCount: 0,
    expiringSoonCount: 0,
    expiredCount: 0,
  },
  categoryDistribution: [],
  storageDistribution: [],
  expiringItems: [],
  lowStockItems: [],
  recentActivity: [],
  status: 'idle',
  error: null,
  activeFetchRequestId: null,
};

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(logout, () => initialState)
      .addCase(fetchDashboardSummaryThunk.pending, (state, action) => {
        state.activeFetchRequestId = action.meta.requestId;
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchDashboardSummaryThunk.fulfilled, (state, action) => {
        if (state.activeFetchRequestId !== action.meta.requestId) {
          return;
        }
        state.activeFetchRequestId = null;
        state.status = 'succeeded';
        state.summary = action.payload?.summary ?? initialState.summary;
        state.categoryDistribution =
          action.payload?.categoryDistribution ?? [];
        state.storageDistribution = action.payload?.storageDistribution ?? [];
        state.expiringItems = action.payload?.expiringItems ?? [];
        state.lowStockItems = action.payload?.lowStockItems ?? [];
        state.recentActivity = action.payload?.recentActivity ?? [];
        state.error = null;
      })
      .addCase(fetchDashboardSummaryThunk.rejected, (state, action) => {
        if (
          action.meta.aborted ||
          state.activeFetchRequestId !== action.meta.requestId
        ) {
          return;
        }
        state.activeFetchRequestId = null;
        state.status = 'failed';
        state.error = action.payload || 'Failed to load dashboard summary.';
      });
  },
});

export const selectDashboardSummary = (state) => state.dashboard.summary;
export const selectDashboardCategoryDistribution = (state) =>
  state.dashboard.categoryDistribution;
export const selectDashboardStorageDistribution = (state) =>
  state.dashboard.storageDistribution;
export const selectDashboardExpiringItems = (state) =>
  state.dashboard.expiringItems;
export const selectDashboardLowStockItems = (state) =>
  state.dashboard.lowStockItems;
export const selectDashboardRecentActivity = (state) =>
  state.dashboard.recentActivity;
export const selectDashboardStatus = (state) => state.dashboard.status;
export const selectDashboardError = (state) => state.dashboard.error;

export default dashboardSlice.reducer;
