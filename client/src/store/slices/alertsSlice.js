import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  fetchAlerts,
  fetchAlertCounts,
  markAlertAsRead,
  dismissAlert,
} from '../../services/alertService.js';
import { DEFAULT_ALERTS_PAGE_SIZE } from '../../features/alerts/constants.js';
import { logout } from './authSlice.js';

export const fetchAlertsThunk = createAsyncThunk(
  'alerts/fetchAlerts',
  async (params = {}, { rejectWithValue, signal }) => {
    try {
      return await fetchAlerts(params, { signal });
    } catch (error) {
      return rejectWithValue(error?.message || 'Failed to load alerts.');
    }
  }
);

export const fetchAlertCountsThunk = createAsyncThunk(
  'alerts/fetchCounts',
  async (_, { rejectWithValue, signal }) => {
    try {
      return await fetchAlertCounts({ signal });
    } catch (error) {
      return rejectWithValue(
        error?.message || 'Failed to load notification counts.'
      );
    }
  }
);

export const markAlertAsReadThunk = createAsyncThunk(
  'alerts/markAsRead',
  async (id, { rejectWithValue }) => {
    try {
      return await markAlertAsRead(id);
    } catch (error) {
      return rejectWithValue(
        error?.message || 'Failed to mark notification as read.'
      );
    }
  }
);

export const dismissAlertThunk = createAsyncThunk(
  'alerts/dismiss',
  async (id, { rejectWithValue }) => {
    try {
      return await dismissAlert(id);
    } catch (error) {
      return rejectWithValue(
        error?.message || 'Failed to dismiss notification.'
      );
    }
  }
);

const DEFAULT_PAGINATION = {
  page: 1,
  limit: DEFAULT_ALERTS_PAGE_SIZE,
  totalItems: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false,
};

const initialState = {
  items: [],
  pagination: DEFAULT_PAGINATION,
  status: 'idle',
  error: null,
  activeFetchRequestId: null,
  unreadCount: 0,
  activeCount: 0,
  countsStatus: 'idle',
  pendingActionById: {},
  actionError: null,
};

const alertsSlice = createSlice({
  name: 'alerts',
  initialState,
  reducers: {
    clearAlertActionError: (state) => {
      state.actionError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(logout, () => initialState)
      .addCase(fetchAlertsThunk.pending, (state, action) => {
        state.activeFetchRequestId = action.meta.requestId;
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchAlertsThunk.fulfilled, (state, action) => {
        if (state.activeFetchRequestId !== action.meta.requestId) {
          return;
        }
        state.activeFetchRequestId = null;
        state.status = 'succeeded';
        state.items = action.payload?.alerts ?? [];
        state.pagination = action.payload?.pagination ?? DEFAULT_PAGINATION;
        state.error = null;
      })
      .addCase(fetchAlertsThunk.rejected, (state, action) => {
        if (
          action.meta.aborted ||
          state.activeFetchRequestId !== action.meta.requestId
        ) {
          return;
        }
        state.activeFetchRequestId = null;
        state.status = 'failed';
        state.error = action.payload || 'Failed to load alerts.';
      })
      .addCase(fetchAlertCountsThunk.pending, (state) => {
        state.countsStatus = 'loading';
      })
      .addCase(fetchAlertCountsThunk.fulfilled, (state, action) => {
        state.countsStatus = 'succeeded';
        state.unreadCount = action.payload?.unreadCount ?? 0;
        state.activeCount = action.payload?.activeCount ?? 0;
      })
      .addCase(fetchAlertCountsThunk.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.countsStatus = 'failed';
      })
      .addCase(markAlertAsReadThunk.pending, (state, action) => {
        state.pendingActionById[action.meta.arg] = 'reading';
        state.actionError = null;
      })
      .addCase(markAlertAsReadThunk.fulfilled, (state, action) => {
        const id = action.meta.arg;
        delete state.pendingActionById[id];
        state.actionError = null;

        const updatedAlert = action.payload?.alert;
        if (updatedAlert?.id) {
          const prev = state.items.find((a) => a.id === updatedAlert.id);
          if (prev && !prev.isRead && updatedAlert.isRead && state.unreadCount > 0) {
            state.unreadCount -= 1;
          }
          state.items = state.items.map((item) =>
            item.id === updatedAlert.id ? updatedAlert : item
          );
        }
      })
      .addCase(markAlertAsReadThunk.rejected, (state, action) => {
        delete state.pendingActionById[action.meta.arg];
        state.actionError =
          action.payload || 'Failed to mark notification as read.';
      })
      .addCase(dismissAlertThunk.pending, (state, action) => {
        state.pendingActionById[action.meta.arg] = 'dismissing';
        state.actionError = null;
      })
      .addCase(dismissAlertThunk.fulfilled, (state, action) => {
        const id = action.meta.arg;
        delete state.pendingActionById[id];
        state.actionError = null;

        const prev = state.items.find((a) => a.id === id);
        if (prev) {
          if (!prev.isRead && state.unreadCount > 0) {
            state.unreadCount -= 1;
          }
          if (state.activeCount > 0) {
            state.activeCount -= 1;
          }
        }
        state.items = state.items.filter((item) => item.id !== id);
      })
      .addCase(dismissAlertThunk.rejected, (state, action) => {
        delete state.pendingActionById[action.meta.arg];
        state.actionError =
          action.payload || 'Failed to dismiss notification.';
      });
  },
});

export const { clearAlertActionError } = alertsSlice.actions;

export const selectAlerts = (state) => state.alerts.items;
export const selectAlertsPagination = (state) => state.alerts.pagination;
export const selectAlertsStatus = (state) => state.alerts.status;
export const selectAlertsError = (state) => state.alerts.error;
export const selectUnreadAlertCount = (state) => state.alerts.unreadCount;
export const selectActiveAlertCount = (state) => state.alerts.activeCount;
export const selectPendingAlertActions = (state) =>
  state.alerts.pendingActionById;
export const selectAlertActionError = (state) => state.alerts.actionError;

export default alertsSlice.reducer;
