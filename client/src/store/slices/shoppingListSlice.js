import { createSlice } from '@reduxjs/toolkit';
import { DEMO_SHOPPING_LISTS } from '../../features/shopping-list/data/shoppingListDemoData';

const initialState = {
  lists: DEMO_SHOPPING_LISTS,
  selectedListId: DEMO_SHOPPING_LISTS[0]?.id || null,
  status: 'idle',
  error: null,
  isDemo: true,
};

const shoppingListSlice = createSlice({
  name: 'shoppingList',
  initialState,
  reducers: {
    selectShoppingList: (state, action) => {
      state.selectedListId = action.payload;
    },
    toggleShoppingListItem: (state, action) => {
      const { listId, itemId } = action.payload;
      const targetList = state.lists.find((list) => list.id === listId);
      if (!targetList) return;
      const targetItem = targetList.items.find((item) => item.id === itemId);
      if (targetItem) {
        targetItem.isPurchased = !targetItem.isPurchased;
      }
    },
  },
});

export const { selectShoppingList, toggleShoppingListItem } =
  shoppingListSlice.actions;

export const selectShoppingLists = (state) => state.shoppingList.lists;
export const selectSelectedShoppingListId = (state) =>
  state.shoppingList.selectedListId;
export const selectShoppingListStatus = (state) => state.shoppingList.status;
export const selectShoppingListError = (state) => state.shoppingList.error;

export default shoppingListSlice.reducer;
