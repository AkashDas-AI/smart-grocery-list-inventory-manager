import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Plus, ShoppingCart } from 'lucide-react';
import { Button, Badge } from '../components/ui';
import { PageHeader, EmptyState } from '../components/common';
import {
  ShoppingListSummary,
  ShoppingListCards,
  ShoppingListDetail,
  AddShoppingListModal,
} from '../features/shopping-list/components';
import {
  selectShoppingLists,
  selectSelectedShoppingListId,
  selectShoppingList,
  toggleShoppingListItem,
} from '../store/slices/shoppingListSlice';

export default function ShoppingListsPage() {
  const dispatch = useDispatch();
  const lists = useSelector(selectShoppingLists);
  const selectedListId = useSelector(selectSelectedShoppingListId);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const selectedList =
    lists.find((list) => list.id === selectedListId) || lists[0] || null;

  const handleSelectList = (listId) => {
    dispatch(selectShoppingList(listId));
  };

  const handleToggleItem = (listId, itemId) => {
    dispatch(toggleShoppingListItem({ listId, itemId }));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Shopping Lists"
        badge={<Badge variant="primary">Demo Preview</Badge>}
        description="Illustrative user shopping lists and item checkoff previews. Interactions are local-only and do not persist to the backend."
        actions={
          <Button
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            onClick={() => setIsAddModalOpen(true)}
          >
            Add Shopping List
          </Button>
        }
      />

      <ShoppingListSummary lists={lists} />

      {lists.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <ShoppingListCards
              lists={lists}
              selectedListId={selectedList?.id}
              onSelectList={handleSelectList}
            />
          </div>
          <div className="lg:col-span-7">
            <ShoppingListDetail
              list={selectedList}
              onToggleItem={handleToggleItem}
            />
          </div>
        </div>
      ) : (
        <EmptyState
          icon={<ShoppingCart className="h-6 w-6" aria-hidden="true" />}
          title="No shopping lists available"
          description="Create a shopping list to start planning grocery purchases."
          action={
            <Button variant="primary" onClick={() => setIsAddModalOpen(true)}>
              Add Shopping List
            </Button>
          }
        />
      )}

      <AddShoppingListModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />
    </div>
  );
}
