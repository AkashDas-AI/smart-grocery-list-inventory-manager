import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import groceryReducer from './slices/grocerySlice';
import inventoryReducer from './slices/inventorySlice';
import shoppingListReducer from './slices/shoppingListSlice';
import alertsReducer from './slices/alertsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    grocery: groceryReducer,
    inventory: inventoryReducer,
    shoppingList: shoppingListReducer,
    alerts: alertsReducer,
  },
});

export default store;
