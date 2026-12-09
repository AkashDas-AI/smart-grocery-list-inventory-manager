import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  fetchInventoryItems,
  fetchInventoryItemById,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
  recordInventoryTransaction,
  fetchInventoryTransactions,
} from '../../services/inventoryService.js';
import {
  STORAGE_LOCATIONS,
  DEFAULT_INVENTORY_PAGE_SIZE,
  DEFAULT_TRANSACTION_PAGE_SIZE,
} from '../../features/inventory/constants.js';
import { logout } from './authSlice.js';

export const fetchInventoryItemsThunk = createAsyncThunk(
  'inventory/fetchItems',
  async (params = {}, { rejectWithValue, signal }) => {
    try {
      return await fetchInventoryItems(params, { signal });
    } catch (error) {
      return rejectWithValue(
        error?.message || 'Failed to load inventory items.'
      );
    }
  }
);

export const fetchInventoryItemByIdThunk = createAsyncThunk(
  'inventory/fetchItemById',
  async (id, { rejectWithValue }) => {
    try {
      return await fetchInventoryItemById(id);
    } catch (error) {
      return rejectWithValue(
        error?.message || 'Failed to load inventory details.'
      );
    }
  }
);

export const createInventoryItemThunk = createAsyncThunk(
  'inventory/createItem',
  async (payload, { rejectWithValue }) => {
    try {
      return await createInventoryItem(payload);
    } catch (error) {
      return rejectWithValue(
        error?.message || 'Failed to create inventory record.'
      );
    }
  }
);

export const updateInventoryItemThunk = createAsyncThunk(
  'inventory/updateItem',
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      return await updateInventoryItem(id, payload);
    } catch (error) {
      return rejectWithValue(
        error?.message || 'Failed to update inventory record.'
      );
    }
  }
);

export const deleteInventoryItemThunk = createAsyncThunk(
  'inventory/deleteItem',
  async (id, { rejectWithValue }) => {
    try {
      return await deleteInventoryItem(id);
    } catch (error) {
      return rejectWithValue(
        error?.message || 'Failed to delete inventory record.'
      );
    }
  }
);

export const recordInventoryTransactionThunk = createAsyncThunk(
  'inventory/recordTransaction',
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      return await recordInventoryTransaction(id, payload);
    } catch (error) {
      return rejectWithValue(
        error?.message || 'Failed to record inventory transaction.'
      );
    }
  }
);

export const fetchInventoryTransactionsThunk = createAsyncThunk(
  'inventory/fetchTransactions',
  async ({ id, page = 1, limit = DEFAULT_TRANSACTION_PAGE_SIZE }, { rejectWithValue, signal }) => {
    try {
      return await fetchInventoryTransactions(id, { page, limit }, { signal });
    } catch (error) {
      return rejectWithValue(
        error?.message || 'Failed to load transaction history.'
      );
    }
  }
);

const DEFAULT_PAGINATION = {
  page: 1,
  limit: DEFAULT_INVENTORY_PAGE_SIZE,
  totalItems: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false,
};

const DEFAULT_TX_PAGINATION = {
  page: 1,
  limit: DEFAULT_TRANSACTION_PAGE_SIZE,
  totalItems: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false,
};

const DEFAULT_SUMMARY = {
  totalItems: 0,
  lowStockCount: 0,
  expiringSoonCount: 0,
  expiredCount: 0,
};

const initialState = {
  items: [],
  pagination: DEFAULT_PAGINATION,
  summary: DEFAULT_SUMMARY,
  storageLocations: STORAGE_LOCATIONS,
  status: 'idle',
  error: null,
  activeFetchRequestId: null,
  selectedItem: null,
  detailStatus: 'idle',
  detailError: null,
  mutationStatus: 'idle',
  mutationError: null,
  transactions: [],
  transactionPagination: DEFAULT_TX_PAGINATION,
  transactionStatus: 'idle',
  transactionError: null,
  activeTxFetchRequestId: null,
};

const inventorySlice = createSlice({
  name: 'inventory',
  initialState,
  reducers: {
    clearInventoryMutationError: (state) => {
      state.mutationError = null;
    },
    clearSelectedInventoryItem: (state) => {
      state.selectedItem = null;
      state.detailStatus = 'idle';
      state.detailError = null;
      state.transactions = [];
      state.transactionPagination = DEFAULT_TX_PAGINATION;
      state.transactionStatus = 'idle';
      state.transactionError = null;
      state.activeTxFetchRequestId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(logout, () => initialState)
      .addCase(fetchInventoryItemsThunk.pending, (state, action) => {
        state.activeFetchRequestId = action.meta.requestId;
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchInventoryItemsThunk.fulfilled, (state, action) => {
        if (state.activeFetchRequestId !== action.meta.requestId) {
          return;
        }
        state.activeFetchRequestId = null;
        state.status = 'succeeded';
        state.items = action.payload?.items ?? [];
        state.pagination = action.payload?.pagination ?? DEFAULT_PAGINATION;
        state.summary = action.payload?.summary ?? state.summary;
        state.error = null;
      })
      .addCase(fetchInventoryItemsThunk.rejected, (state, action) => {
        if (
          action.meta.aborted ||
          state.activeFetchRequestId !== action.meta.requestId
        ) {
          return;
        }
        state.activeFetchRequestId = null;
        state.status = 'failed';
        state.error = action.payload || 'Failed to load inventory items.';
      })
      .addCase(fetchInventoryItemByIdThunk.pending, (state) => {
        state.detailStatus = 'loading';
        state.detailError = null;
      })
      .addCase(fetchInventoryItemByIdThunk.fulfilled, (state, action) => {
        state.detailStatus = 'succeeded';
        state.selectedItem = action.payload?.item ?? null;
        state.detailError = null;
      })
      .addCase(fetchInventoryItemByIdThunk.rejected, (state, action) => {
        state.detailStatus = 'failed';
        state.detailError = action.payload || 'Failed to load inventory details.';
      })
      .addCase(createInventoryItemThunk.pending, (state) => {
        state.mutationStatus = 'submitting';
        state.mutationError = null;
      })
      .addCase(createInventoryItemThunk.fulfilled, (state) => {
        state.mutationStatus = 'idle';
        state.mutationError = null;
      })
      .addCase(createInventoryItemThunk.rejected, (state, action) => {
        state.mutationStatus = 'idle';
        state.mutationError =
          action.payload || 'Failed to create inventory record.';
      })
      .addCase(updateInventoryItemThunk.pending, (state) => {
        state.mutationStatus = 'submitting';
        state.mutationError = null;
      })
      .addCase(updateInventoryItemThunk.fulfilled, (state, action) => {
        state.mutationStatus = 'idle';
        state.mutationError = null;
        const updated = action.payload?.item;
        if (updated?.id) {
          state.items = state.items.map((item) =>
            item.id === updated.id ? updated : item
          );
          if (state.selectedItem?.id === updated.id) {
            state.selectedItem = updated;
          }
        }
      })
      .addCase(updateInventoryItemThunk.rejected, (state, action) => {
        state.mutationStatus = 'idle';
        state.mutationError =
          action.payload || 'Failed to update inventory record.';
      })
      .addCase(deleteInventoryItemThunk.pending, (state) => {
        state.mutationStatus = 'deleting';
        state.mutationError = null;
      })
      .addCase(deleteInventoryItemThunk.fulfilled, (state, action) => {
        state.mutationStatus = 'idle';
        state.mutationError = null;
        const deletedId = action.payload?.deletedId;
        if (deletedId) {
          state.items = state.items.filter((item) => item.id !== deletedId);
          if (state.selectedItem?.id === deletedId) {
            state.selectedItem = null;
          }
        }
      })
      .addCase(deleteInventoryItemThunk.rejected, (state, action) => {
        state.mutationStatus = 'idle';
        state.mutationError =
          action.payload || 'Failed to delete inventory record.';
      })
      .addCase(recordInventoryTransactionThunk.pending, (state) => {
        state.mutationStatus = 'transacting';
        state.mutationError = null;
      })
      .addCase(recordInventoryTransactionThunk.fulfilled, (state, action) => {
        state.mutationStatus = 'idle';
        state.mutationError = null;
        const updatedInventory = action.payload?.inventory;
        const createdTx = action.payload?.transaction;
        if (updatedInventory?.id) {
          state.items = state.items.map((item) =>
            item.id === updatedInventory.id ? updatedInventory : item
          );
          if (state.selectedItem?.id === updatedInventory.id) {
            state.selectedItem = updatedInventory;
          }
        }
        if (
          createdTx?.id &&
          state.selectedItem?.id === createdTx.inventoryId &&
          state.transactionPagination.page === 1
        ) {
          state.transactions = [createdTx, ...state.transactions].slice(
            0,
            state.transactionPagination.limit || DEFAULT_TRANSACTION_PAGE_SIZE
          );
          state.transactionPagination.totalItems += 1;
        }
      })
      .addCase(recordInventoryTransactionThunk.rejected, (state, action) => {
        state.mutationStatus = 'idle';
        state.mutationError =
          action.payload || 'Failed to record inventory transaction.';
      })
      .addCase(fetchInventoryTransactionsThunk.pending, (state, action) => {
        state.activeTxFetchRequestId = action.meta.requestId;
        state.transactionStatus = 'loading';
        state.transactionError = null;
      })
      .addCase(fetchInventoryTransactionsThunk.fulfilled, (state, action) => {
        if (state.activeTxFetchRequestId !== action.meta.requestId) {
          return;
        }
        state.activeTxFetchRequestId = null;
        state.transactionStatus = 'succeeded';
        state.transactions = action.payload?.transactions ?? [];
        state.transactionPagination =
          action.payload?.pagination ?? DEFAULT_TX_PAGINATION;
        state.transactionError = null;
      })
      .addCase(fetchInventoryTransactionsThunk.rejected, (state, action) => {
        if (
          action.meta.aborted ||
          state.activeTxFetchRequestId !== action.meta.requestId
        ) {
          return;
        }
        state.activeTxFetchRequestId = null;
        state.transactionStatus = 'failed';
        state.transactionError =
          action.payload || 'Failed to load transaction history.';
      });
  },
});

export const {
  clearInventoryMutationError,
  clearSelectedInventoryItem,
} = inventorySlice.actions;

export const selectInventoryItems = (state) => state.inventory.items;
export const selectInventoryPagination = (state) => state.inventory.pagination;
export const selectInventorySummary = (state) => state.inventory.summary;
export const selectStorageLocations = (state) =>
  state.inventory.storageLocations;
export const selectInventoryStatus = (state) => state.inventory.status;
export const selectInventoryError = (state) => state.inventory.error;
export const selectSelectedInventoryItem = (state) =>
  state.inventory.selectedItem;
export const selectInventoryMutationStatus = (state) =>
  state.inventory.mutationStatus;
export const selectInventoryMutationError = (state) =>
  state.inventory.mutationError;
export const selectInventoryTransactions = (state) =>
  state.inventory.transactions;
export const selectInventoryTransactionPagination = (state) =>
  state.inventory.transactionPagination;
export const selectInventoryTransactionStatus = (state) =>
  state.inventory.transactionStatus;
export const selectInventoryTransactionError = (state) =>
  state.inventory.transactionError;

export default inventorySlice.reducer;
