import { createSlice } from '@reduxjs/toolkit';
import {
  DEMO_INVENTORY_ITEMS,
  DEMO_STORAGE_LOCATIONS,
} from '../../features/inventory/data/inventoryDemoData';

const initialState = {
  items: DEMO_INVENTORY_ITEMS,
  storageLocations: DEMO_STORAGE_LOCATIONS,
  status: 'idle',
  error: null,
  isDemo: true,
};

const inventorySlice = createSlice({
  name: 'inventory',
  initialState,
  reducers: {},
});

export const selectInventoryItems = (state) => state.inventory.items;
export const selectStorageLocations = (state) => state.inventory.storageLocations;
export const selectInventoryStatus = (state) => state.inventory.status;
export const selectInventoryError = (state) => state.inventory.error;

export default inventorySlice.reducer;
