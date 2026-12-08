import { createSlice } from '@reduxjs/toolkit';
import {
  DEMO_GROCERY_PRODUCTS,
  DEMO_GROCERY_CATEGORIES,
} from '../../features/grocery/data/groceryDemoData';

const initialState = {
  items: DEMO_GROCERY_PRODUCTS,
  categories: DEMO_GROCERY_CATEGORIES,
  status: 'idle',
  error: null,
  isDemo: true,
};

const grocerySlice = createSlice({
  name: 'grocery',
  initialState,
  reducers: {},
});

export const selectGroceryProducts = (state) => state.grocery.items;
export const selectGroceryCategories = (state) => state.grocery.categories;
export const selectGroceryStatus = (state) => state.grocery.status;
export const selectGroceryError = (state) => state.grocery.error;

export default grocerySlice.reducer;
