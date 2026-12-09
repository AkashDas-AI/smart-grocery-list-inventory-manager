import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import {
  Plus,
  Package,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  Clock,
  AlertOctagon,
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
  InventoryFilterBar,
  InventoryFormModal,
  QuantityOperationModal,
  InventoryDetailModal,
  DeleteInventoryModal,
} from '../features/inventory/components';
import {
  parseInventorySearchParams,
  buildInventorySearchParams,
  buildActiveFilterChips,
} from '../features/inventory/utils/filterParams.js';
import {
  fetchInventoryItemsThunk,
  fetchInventoryTransactionsThunk,
  clearSelectedInventoryItem,
  selectInventoryItems,
  selectInventoryPagination,
  selectInventorySummary,
  selectInventoryStatus,
  selectInventoryError,
} from '../store/slices/inventorySlice.js';
import { fetchAlertCountsThunk } from '../store/slices/alertsSlice.js';

export default function InventoryPage() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const inventoryItems = useSelector(selectInventoryItems);
  const pagination = useSelector(selectInventoryPagination);
  const summary = useSelector(selectInventorySummary);
  const status = useSelector(selectInventoryStatus);
  const error = useSelector(selectInventoryError);

  const [feedbackBanner, setFeedbackBanner] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [quantityItem, setQuantityItem] = useState(null);
  const [detailItem, setDetailItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);

  // URL searchParams is the single source of truth for all inventory filters and pagination
  const filters = useMemo(
    () => parseInventorySearchParams(searchParams),
    [searchParams]
  );

  const activeChips = useMemo(
    () => buildActiveFilterChips(filters),
    [filters]
  );

  const loadInventory = useCallback(
    (activeFilters = filters) => {
      return dispatch(
        fetchInventoryItemsThunk({
          page: activeFilters.page,
          limit: activeFilters.limit,
          search: activeFilters.search,
          location: activeFilters.location,
          category: activeFilters.category,
          tags: activeFilters.tags,
          alert: activeFilters.alert,
          preset: activeFilters.preset,
          sort: activeFilters.sort,
        })
      );
    },
    [dispatch, filters]
  );

  useEffect(() => {
    const requestPromise = loadInventory(filters);
    return () => {
      requestPromise.abort();
    };
  }, [loadInventory, filters]);

  useEffect(() => {
    if (!feedbackBanner) return undefined;
    const timer = setTimeout(() => setFeedbackBanner(''), 4000);
    return () => clearTimeout(timer);
  }, [feedbackBanner]);

  const updateUrlFilters = useCallback(
    (updater) => {
      const nextFilters =
        typeof updater === 'function' ? updater(filters) : updater;
      const nextParams = buildInventorySearchParams(nextFilters);
      setSearchParams(nextParams);
    },
    [filters, setSearchParams]
  );

  const handleFilterChange = useCallback(
    (key, value) => {
      updateUrlFilters((prev) => ({
        ...prev,
        [key]: value,
        page: 1,
      }));
    },
    [updateUrlFilters]
  );

  const handleTogglePreset = useCallback(
    (presetValue) => {
      updateUrlFilters((prev) => ({
        ...prev,
        preset: prev.preset === presetValue ? '' : presetValue,
        page: 1,
      }));
    },
    [updateUrlFilters]
  );

  const handleAddTags = useCallback(
    (newTags) => {
      updateUrlFilters((prev) => {
        const merged = Array.from(new Set([...prev.tags, ...newTags]));
        return {
          ...prev,
          tags: merged,
          page: 1,
        };
      });
    },
    [updateUrlFilters]
  );

  const handleRemoveChip = useCallback(
    (chip) => {
      updateUrlFilters((prev) => {
        if (chip.key === 'tag') {
          return {
            ...prev,
            tags: prev.tags.filter((t) => t !== chip.value),
            page: 1,
          };
        }
        return {
          ...prev,
          [chip.key]: '',
          page: 1,
        };
      });
    },
    [updateUrlFilters]
  );

  const handleClearAll = useCallback(() => {
    setSearchParams(new URLSearchParams());
  }, [setSearchParams]);

  const isLoading = status === 'loading';
  const hasActiveFilters = activeChips.length > 0;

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
    loadInventory(filters);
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
    loadInventory(filters);
    dispatch(fetchAlertCountsThunk());
  };

  const handleDeleteSuccess = () => {
    setFeedbackBanner('Inventory record deleted successfully.');
    dispatch(fetchAlertCountsThunk());
    if (inventoryItems.length <= 1 && filters.page > 1) {
      updateUrlFilters((prev) => ({ ...prev, page: prev.page - 1 }));
    } else {
      loadInventory(filters);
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
        description="Manage your personal pantry stock, storage locations, smart presets, expiry dates, and auditable quantity movements."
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

      {/* Global Per-User Inventory Summary */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card padding="sm" className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-text-secondary">Total Records</p>
            <p className="mt-0.5 text-2xl font-bold text-text-primary">{summary.totalItems}</p>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-primary-200 bg-primary-50 text-primary-700">
            <Package className="h-4 w-4" aria-hidden="true" />
          </span>
        </Card>
        <Card padding="sm" className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-text-secondary">Low Stock</p>
            <p className="mt-0.5 text-2xl font-bold text-text-primary">{summary.lowStockCount}</p>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-warning-border bg-warning-bg text-warning-text">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          </span>
        </Card>
        <Card padding="sm" className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-text-secondary">Expiring Soon</p>
            <p className="mt-0.5 text-2xl font-bold text-text-primary">{summary.expiringSoonCount}</p>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-info-border bg-info-bg text-info-text">
            <Clock className="h-4 w-4" aria-hidden="true" />
          </span>
        </Card>
        <Card padding="sm" className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-text-secondary">Expired</p>
            <p className="mt-0.5 text-2xl font-bold text-text-primary">{summary.expiredCount}</p>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-danger-border bg-danger-bg text-danger-text">
            <AlertOctagon className="h-4 w-4" aria-hidden="true" />
          </span>
        </Card>
      </div>

      {/* URL-Synchronized Filter, Search, Preset & Sort Bar */}
      <InventoryFilterBar
        filters={filters}
        onFilterChange={handleFilterChange}
        onTogglePreset={handleTogglePreset}
        onAddTags={handleAddTags}
        onRemoveChip={handleRemoveChip}
        onClearAll={handleClearAll}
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
          onRetry={() => loadInventory(filters)}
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
                {pagination.totalItems === 1 ? 'record' : 'records'} matching
              </p>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!pagination.hasPrevPage || isLoading}
                  onClick={() =>
                    updateUrlFilters((prev) => ({
                      ...prev,
                      page: Math.max(1, prev.page - 1),
                    }))
                  }
                  leftIcon={<ChevronLeft className="h-4 w-4" aria-hidden="true" />}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!pagination.hasNextPage || isLoading}
                  onClick={() =>
                    updateUrlFilters((prev) => ({
                      ...prev,
                      page: prev.page + 1,
                    }))
                  }
                  rightIcon={<ChevronRight className="h-4 w-4" aria-hidden="true" />}
                >
                  Next
                </Button>
              </div>
            </div>
          </Card>
        </div>
      ) : hasActiveFilters ? (
        <EmptyState
          icon={<Package className="h-6 w-6" aria-hidden="true" />}
          title="No matching inventory records"
          description="No inventory records match your active search, filters, or preset."
          action={
            <Button variant="secondary" onClick={handleClearAll}>
              Clear All Filters
            </Button>
          }
        />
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
