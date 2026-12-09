import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Plus,
  Package,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react';
import { Button, Card } from '../components/ui';
import {
  PageHeader,
  EmptyState,
  LoadingState,
  ErrorState,
} from '../components/common';
import {
  InventoryList,
  InventoryFormModal,
  QuantityOperationModal,
  InventoryDetailModal,
  DeleteInventoryModal,
} from '../features/inventory/components';
import { DEFAULT_INVENTORY_PAGE_SIZE } from '../features/inventory/constants';
import {
  fetchInventoryItemsThunk,
  fetchInventoryTransactionsThunk,
  clearSelectedInventoryItem,
  selectInventoryItems,
  selectInventoryPagination,
  selectInventoryStatus,
  selectInventoryError,
} from '../store/slices/inventorySlice.js';
import { fetchAlertCountsThunk } from '../store/slices/alertsSlice.js';

export default function InventoryPage() {
  const dispatch = useDispatch();
  const inventoryItems = useSelector(selectInventoryItems);
  const pagination = useSelector(selectInventoryPagination);
  const status = useSelector(selectInventoryStatus);
  const error = useSelector(selectInventoryError);

  const [page, setPage] = useState(1);
  const [feedbackBanner, setFeedbackBanner] = useState('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [quantityItem, setQuantityItem] = useState(null);
  const [detailItem, setDetailItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);

  const loadInventory = useCallback(
    (targetPage = page) => {
      return dispatch(
        fetchInventoryItemsThunk({
          page: targetPage,
          limit: DEFAULT_INVENTORY_PAGE_SIZE,
        })
      );
    },
    [dispatch, page]
  );

  useEffect(() => {
    const requestPromise = loadInventory(page);
    return () => {
      requestPromise.abort();
    };
  }, [loadInventory, page]);

  useEffect(() => {
    if (!feedbackBanner) return undefined;
    const timer = setTimeout(() => setFeedbackBanner(''), 4000);
    return () => clearTimeout(timer);
  }, [feedbackBanner]);

  const isLoading = status === 'loading';

  const handleOpenCreate = () => {
    setEditingItem(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingItem(null);
  };

  const handleFormSuccess = () => {
    setFeedbackBanner(
      editingItem
        ? 'Inventory record updated successfully.'
        : 'Inventory record added successfully.'
    );
    loadInventory(page);
    dispatch(fetchAlertCountsThunk());
  };

  const handleQuantitySuccess = (result) => {
    const updatedItem = result?.inventory;
    const tx = result?.transaction;
    if (updatedItem && detailItem?.id === updatedItem.id) {
      setDetailItem(updatedItem);
      dispatch(
        fetchInventoryTransactionsThunk({
          id: updatedItem.id,
          page: 1,
        })
      );
    }
    setFeedbackBanner(
      tx
        ? `Stock updated (${tx.type}: ${tx.previousQuantity} → ${tx.newQuantity}).`
        : 'Inventory stock updated successfully.'
    );
    dispatch(fetchAlertCountsThunk());
  };

  const handleDeleteSuccess = () => {
    setFeedbackBanner('Inventory record deleted successfully.');
    dispatch(fetchAlertCountsThunk());
    if (inventoryItems.length <= 1 && page > 1) {
      setPage((prev) => prev - 1);
    } else {
      loadInventory(page);
    }
  };

  const handleCloseDetail = () => {
    setDetailItem(null);
    dispatch(clearSelectedInventoryItem());
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory"
        description="Manage your personal pantry stock, storage locations, purchase prices, expiry dates, and auditable quantity movements."
        actions={
          <Button
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            onClick={handleOpenCreate}
          >
            Add Inventory
          </Button>
        }
      />

      {feedbackBanner && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-success-border bg-success-bg px-4 py-2.5 text-sm font-medium text-success-text"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{feedbackBanner}</span>
        </div>
      )}

      {/* Inventory States: Loading, Error, List, or Empty */}
      {isLoading && inventoryItems.length === 0 ? (
        <LoadingState label="Loading your inventory..." />
      ) : status === 'failed' ? (
        <ErrorState
          title="Unable to load inventory"
          message={error || 'An error occurred while fetching your inventory.'}
          onRetry={() => loadInventory(page)}
        />
      ) : inventoryItems.length > 0 ? (
        <div
          className={isLoading ? 'space-y-4 opacity-70 transition-opacity' : 'space-y-4'}
          aria-busy={isLoading}
        >
          <InventoryList
            items={inventoryItems}
            onViewDetails={(item) => setDetailItem(item)}
            onUpdateQuantity={(item) => setQuantityItem(item)}
            onEdit={handleOpenEdit}
            onDelete={(item) => setDeletingItem(item)}
          />

          {/* Server-Side Pagination Controls */}
          <Card padding="sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-text-secondary">
                Showing page{' '}
                <strong className="text-text-primary">{pagination.page}</strong>{' '}
                of{' '}
                <strong className="text-text-primary">
                  {Math.max(pagination.totalPages, 1)}
                </strong>{' '}
                ·{' '}
                <strong className="text-text-primary">
                  {pagination.totalItems}
                </strong>{' '}
                {pagination.totalItems === 1 ? 'record' : 'records'} total
              </p>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!pagination.hasPrevPage || isLoading}
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  leftIcon={<ChevronLeft className="h-4 w-4" aria-hidden="true" />}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!pagination.hasNextPage || isLoading}
                  onClick={() => setPage((prev) => prev + 1)}
                  rightIcon={<ChevronRight className="h-4 w-4" aria-hidden="true" />}
                >
                  Next
                </Button>
              </div>
            </div>
          </Card>
        </div>
      ) : (
        <EmptyState
          icon={<Package className="h-6 w-6" aria-hidden="true" />}
          title="Your inventory is empty"
          description="Add a grocery catalogue product to start tracking stock quantities, storage locations, and movements."
          action={
            <Button
              variant="primary"
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              onClick={handleOpenCreate}
            >
              Add Inventory
            </Button>
          }
        />
      )}

      <InventoryFormModal
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        initialItem={editingItem}
        onSuccess={handleFormSuccess}
      />

      <QuantityOperationModal
        isOpen={Boolean(quantityItem)}
        item={quantityItem}
        onClose={() => setQuantityItem(null)}
        onSuccess={handleQuantitySuccess}
      />

      <InventoryDetailModal
        isOpen={Boolean(detailItem)}
        item={detailItem}
        onClose={handleCloseDetail}
        onOpenQuantityModal={(item) => setQuantityItem(item)}
      />

      <DeleteInventoryModal
        isOpen={Boolean(deletingItem)}
        item={deletingItem}
        onClose={() => setDeletingItem(null)}
        onSuccess={handleDeleteSuccess}
      />
    </div>
  );
}
