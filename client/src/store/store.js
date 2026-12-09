import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import groceryReducer from './slices/grocerySlice';
import inventoryReducer from './slices/inventorySlice';
import shoppingListReducer from './slices/shoppingListSlice';
import alertsReducer from './slices/alertsSlice';
import dashboardReducer from './slices/dashboardSlice.js';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    grocery: groceryReducer,
    inventory: inventoryReducer,
    shoppingList: shoppingListReducer,
    alerts: alertsReducer,
    dashboard: dashboardReducer,
  },
});

export default store;
