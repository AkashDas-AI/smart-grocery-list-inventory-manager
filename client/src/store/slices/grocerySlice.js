import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  fetchGroceryItems,
  createGroceryItem,
  updateGroceryItem,
  deleteGroceryItem,
} from '../../services/groceryService.js';
import {
  GROCERY_CATEGORIES,
  GROCERY_UNITS,
  DEFAULT_GROCERY_PAGE_SIZE,
} from '../../features/grocery/constants.js';

export const fetchGroceryItemsThunk = createAsyncThunk(
  'grocery/fetchItems',
  async (params = {}, { rejectWithValue, signal }) => {
    try {
      return await fetchGroceryItems(params, { signal });
    } catch (error) {
      return rejectWithValue(
        error?.message || 'Failed to load grocery catalogue items.'
      );
    }
  }
);

export const createGroceryItemThunk = createAsyncThunk(
  'grocery/createItem',
  async (payload, { rejectWithValue }) => {
    try {
      return await createGroceryItem(payload);
    } catch (error) {
      return rejectWithValue(
        error?.message || 'Failed to create grocery item.'
      );
    }
  }
);

export const updateGroceryItemThunk = createAsyncThunk(
  'grocery/updateItem',
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      return await updateGroceryItem(id, payload);
    } catch (error) {
      return rejectWithValue(
        error?.message || 'Failed to update grocery item.'
      );
    }
  }
);

export const deleteGroceryItemThunk = createAsyncThunk(
  'grocery/deleteItem',
  async (id, { rejectWithValue }) => {
    try {
      return await deleteGroceryItem(id);
    } catch (error) {
      return rejectWithValue(
        error?.message || 'Failed to delete grocery item.'
      );
    }
  }
);

const initialState = {
  items: [],
  pagination: {
    page: 1,
    limit: DEFAULT_GROCERY_PAGE_SIZE,
    totalItems: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false,
  },
  categories: GROCERY_CATEGORIES,
  units: GROCERY_UNITS,
  status: 'idle',
  error: null,
  activeFetchRequestId: null,
  mutationStatus: 'idle',
  mutationError: null,
};

const grocerySlice = createSlice({
  name: 'grocery',
  initialState,
  reducers: {
    clearGroceryMutationError: (state) => {
      state.mutationError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchGroceryItemsThunk.pending, (state, action) => {
        state.activeFetchRequestId = action.meta.requestId;
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchGroceryItemsThunk.fulfilled, (state, action) => {
        if (state.activeFetchRequestId !== action.meta.requestId) {
          return;
        }
        state.activeFetchRequestId = null;
        state.status = 'succeeded';
        state.items = action.payload?.items ?? [];
        state.pagination = action.payload?.pagination ?? initialState.pagination;
        state.error = null;
      })
      .addCase(fetchGroceryItemsThunk.rejected, (state, action) => {
        if (
          action.meta.aborted ||
          state.activeFetchRequestId !== action.meta.requestId
        ) {
          return;
        }
        state.activeFetchRequestId = null;
        state.status = 'failed';
        state.error =
          action.payload || 'Failed to load grocery catalogue items.';
      })
      .addCase(createGroceryItemThunk.pending, (state) => {
        state.mutationStatus = 'submitting';
        state.mutationError = null;
      })
      .addCase(createGroceryItemThunk.fulfilled, (state) => {
        state.mutationStatus = 'idle';
        state.mutationError = null;
      })
      .addCase(createGroceryItemThunk.rejected, (state, action) => {
        state.mutationStatus = 'idle';
        state.mutationError =
          action.payload || 'Failed to create grocery item.';
      })
      .addCase(updateGroceryItemThunk.pending, (state) => {
        state.mutationStatus = 'submitting';
        state.mutationError = null;
      })
      .addCase(updateGroceryItemThunk.fulfilled, (state, action) => {
        state.mutationStatus = 'idle';
        state.mutationError = null;
        const updatedItem = action.payload?.item;
        if (updatedItem?.id) {
          state.items = state.items.map((item) =>
            item.id === updatedItem.id ? updatedItem : item
          );
        }
      })
      .addCase(updateGroceryItemThunk.rejected, (state, action) => {
        state.mutationStatus = 'idle';
        state.mutationError =
          action.payload || 'Failed to update grocery item.';
      })
      .addCase(deleteGroceryItemThunk.pending, (state) => {
        state.mutationStatus = 'deleting';
        state.mutationError = null;
      })
      .addCase(deleteGroceryItemThunk.fulfilled, (state, action) => {
        state.mutationStatus = 'idle';
        state.mutationError = null;
        const deletedId = action.payload?.deletedId;
        if (deletedId) {
          state.items = state.items.filter((item) => item.id !== deletedId);
        }
      })
      .addCase(deleteGroceryItemThunk.rejected, (state, action) => {
        state.mutationStatus = 'idle';
        state.mutationError =
          action.payload || 'Failed to delete grocery item.';
      });
  },
});

export const { clearGroceryMutationError } = grocerySlice.actions;

export const selectGroceryProducts = (state) => state.grocery.items;
export const selectGroceryPagination = (state) => state.grocery.pagination;
export const selectGroceryCategories = (state) => state.grocery.categories;
export const selectGroceryUnits = (state) => state.grocery.units;
export const selectGroceryStatus = (state) => state.grocery.status;
export const selectGroceryError = (state) => state.grocery.error;
export const selectGroceryMutationStatus = (state) =>
  state.grocery.mutationStatus;
export const selectGroceryMutationError = (state) =>
  state.grocery.mutationError;

export default grocerySlice.reducer;
