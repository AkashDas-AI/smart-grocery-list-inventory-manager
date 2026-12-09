import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ChevronLeft, ChevronRight, ArrowUpDown, History } from 'lucide-react';
import { Modal, Button, Badge, Spinner } from '../../../components/ui';
import { ErrorState, EmptyState } from '../../../components/common';
import { formatCurrency } from '../../../utils/formatters';
import {
  TRANSACTION_TYPE_META,
  DEFAULT_TRANSACTION_PAGE_SIZE,
} from '../constants';
import {
  fetchInventoryTransactionsThunk,
  selectInventoryTransactions,
  selectInventoryTransactionPagination,
  selectInventoryTransactionStatus,
  selectInventoryTransactionError,
} from '../../../store/slices/inventorySlice.js';

function formatTimestamp(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatQuantityDelta(tx, unit) {
  const diff = tx.newQuantity - tx.previousQuantity;
  const sign = diff > 0 ? '+' : diff < 0 ? '-' : '';
  return `${sign}${tx.quantityChange} ${unit}`;
}

export function InventoryDetailModal({
  isOpen,
  item,
  onClose,
  onOpenQuantityModal,
}) {
  const dispatch = useDispatch();
  const transactions = useSelector(selectInventoryTransactions);
  const pagination = useSelector(selectInventoryTransactionPagination);
  const status = useSelector(selectInventoryTransactionStatus);
  const error = useSelector(selectInventoryTransactionError);

  const [txPage, setTxPage] = useState(1);

  const loadHistory = useCallback(
    (targetPage = txPage) => {
      if (!item?.id) return null;
      return dispatch(
        fetchInventoryTransactionsThunk({
          id: item.id,
          page: targetPage,
          limit: DEFAULT_TRANSACTION_PAGE_SIZE,
        })
      );
    },
    [dispatch, item?.id, txPage]
  );

  useEffect(() => {
    if (isOpen && item?.id) {
      setTxPage(1);
    }
  }, [isOpen, item?.id]);

  useEffect(() => {
    if (!isOpen || !item?.id) return undefined;
    const promise = loadHistory(txPage);
    return () => {
      promise?.abort();
    };
  }, [isOpen, item?.id, txPage, loadHistory]);

  const productName = item?.product?.name || 'Catalogue Product';
  const category = item?.product?.category || 'Uncategorized';
  const unit = item?.product?.unit || 'units';
  const isLoading = status === 'loading';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={productName}
      description="Inventory stock metadata and auditable transaction history."
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {item && (
            <Button
              variant="primary"
              onClick={() => onOpenQuantityModal?.(item)}
              leftIcon={<ArrowUpDown className="h-4 w-4" aria-hidden="true" />}
            >
              Update Stock
            </Button>
          )}
        </>
      }
    >
      {item && (
        <div className="space-y-5">
          {/* Metadata Grid */}
          <div className="grid grid-cols-2 gap-3 rounded-lg border border-border-subtle bg-surface-muted/40 p-3.5 text-xs sm:grid-cols-3">
            <div>
              <p className="text-text-muted">Category</p>
              <p className="mt-0.5 font-semibold text-text-primary">{category}</p>
            </div>
            <div>
              <p className="text-text-muted">Current Quantity</p>
              <p className="mt-0.5 font-semibold text-text-primary">
                {item.quantity} {unit}
              </p>
            </div>
            <div>
              <p className="text-text-muted">Minimum Stock</p>
              <p className="mt-0.5 font-semibold text-text-primary">
                {item.minimumStock} {unit}
              </p>
            </div>
            <div>
              <p className="text-text-muted">Storage Location</p>
              <p className="mt-0.5 font-semibold text-text-primary">
                {item.storageLocation}
              </p>
            </div>
            <div>
              <p className="text-text-muted">Total Purchase Price</p>
              <p className="mt-0.5 font-semibold text-text-primary">
                {item.purchasePrice !== null && item.purchasePrice !== undefined
                  ? formatCurrency(item.purchasePrice)
                  : '—'}
              </p>
            </div>
            <div>
              <p className="text-text-muted">Expiry Date</p>
              <p className="mt-0.5 font-semibold text-text-primary">
                {item.expiryDate || 'No expiry'}
              </p>
            </div>
          </div>

          {/* Transaction History */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-text-primary">
                Transaction History
              </h3>
              {pagination.totalItems > 0 && (
                <span className="text-xs text-text-muted">
                  {pagination.totalItems}{' '}
                  {pagination.totalItems === 1 ? 'movement' : 'movements'}
                </span>
              )}
            </div>

            {isLoading && transactions.length === 0 ? (
              <div className="flex items-center justify-center gap-2 rounded-lg border border-border-subtle py-8 text-sm text-text-secondary">
                <Spinner size="sm" />
                <span>Loading transaction history...</span>
              </div>
            ) : status === 'failed' ? (
              <ErrorState
                title="Unable to load transaction history"
                message={error || 'Could not retrieve stock movements.'}
                onRetry={() => loadHistory(txPage)}
              />
            ) : transactions.length === 0 ? (
              <EmptyState
                icon={<History className="h-5 w-5" aria-hidden="true" />}
                title="No stock movements yet"
                description="Use Update Stock to record additions, restocks, consumption, adjustments, or expired removals."
              />
            ) : (
              <div className="space-y-2.5">
                <ul className="divide-y divide-border-subtle rounded-lg border border-border-subtle bg-surface-card">
                  {transactions.map((tx) => {
                    const meta =
                      TRANSACTION_TYPE_META[tx.type] ||
                      TRANSACTION_TYPE_META.ADJUST;
                    return (
                      <li key={tx.id} className="px-3.5 py-3 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Badge variant={meta.badgeVariant} size="sm">
                              {tx.type}
                            </Badge>
                            <span className="font-semibold text-text-primary">
                              {formatQuantityDelta(tx, unit)}
                            </span>
                            <span className="text-text-muted">
                              ({tx.previousQuantity} → {tx.newQuantity} {unit})
                            </span>
                          </div>
                          <span className="text-text-muted">
                            {formatTimestamp(tx.createdAt)}
                          </span>
                        </div>
                        {tx.note && (
                          <p className="mt-1.5 text-text-secondary">{tx.note}</p>
                        )}
                      </li>
                    );
                  })}
                </ul>

                {pagination.totalPages > 1 && (
                  <div className="flex items-center justify-between pt-1 text-xs text-text-secondary">
                    <span>
                      Page {pagination.page} of {pagination.totalPages}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={!pagination.hasPrevPage || isLoading}
                        onClick={() => setTxPage((p) => Math.max(1, p - 1))}
                        leftIcon={<ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />}
                      >
                        Prev
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={!pagination.hasNextPage || isLoading}
                        onClick={() => setTxPage((p) => p + 1)}
                        rightIcon={<ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}

export default InventoryDetailModal;
