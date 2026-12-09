import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Bell,
  BellDot,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Button, Card } from '../components/ui';
import {
  PageHeader,
  EmptyState,
  LoadingState,
  ErrorState,
} from '../components/common';
import { AlertFilterBar, AlertList } from '../features/alerts/components';
import { DEFAULT_ALERTS_PAGE_SIZE } from '../features/alerts/constants';
import {
  fetchAlertsThunk,
  fetchAlertCountsThunk,
  markAlertAsReadThunk,
  dismissAlertThunk,
  clearAlertActionError,
  selectAlerts,
  selectAlertsPagination,
  selectAlertsStatus,
  selectAlertsError,
  selectUnreadAlertCount,
  selectActiveAlertCount,
  selectPendingAlertActions,
  selectAlertActionError,
} from '../store/slices/alertsSlice.js';

export default function AlertsPage() {
  const dispatch = useDispatch();
  const alerts = useSelector(selectAlerts);
  const pagination = useSelector(selectAlertsPagination);
  const status = useSelector(selectAlertsStatus);
  const error = useSelector(selectAlertsError);
  const unreadCount = useSelector(selectUnreadAlertCount);
  const activeCount = useSelector(selectActiveAlertCount);
  const pendingActionById = useSelector(selectPendingAlertActions);
  const actionError = useSelector(selectAlertActionError);

  const [selectedType, setSelectedType] = useState('');
  const [selectedReadStatus, setSelectedReadStatus] = useState('');
  const [page, setPage] = useState(1);
  const [statusFeedback, setStatusFeedback] = useState('');

  const loadAlerts = useCallback(
    (targetPage = page) => {
      return dispatch(
        fetchAlertsThunk({
          page: targetPage,
          limit: DEFAULT_ALERTS_PAGE_SIZE,
          type: selectedType,
          isRead: selectedReadStatus,
        })
      );
    },
    [dispatch, page, selectedType, selectedReadStatus]
  );

  useEffect(() => {
    const promise = loadAlerts(page);
    return () => {
      promise.abort();
    };
  }, [loadAlerts, page]);

  useEffect(() => {
    const countsPromise = dispatch(fetchAlertCountsThunk());
    return () => {
      countsPromise.abort();
    };
  }, [dispatch]);

  useEffect(() => {
    if (!statusFeedback) return undefined;
    const timer = setTimeout(() => setStatusFeedback(''), 3500);
    return () => clearTimeout(timer);
  }, [statusFeedback]);

  const hasActiveFilters = Boolean(selectedType || selectedReadStatus);
  const isLoading = status === 'loading';

  const handleSelectType = (nextType) => {
    setSelectedType(nextType);
    setPage(1);
  };

  const handleSelectReadStatus = (nextStatus) => {
    setSelectedReadStatus(nextStatus);
    setPage(1);
  };

  const handleClearFilters = () => {
    setSelectedType('');
    setSelectedReadStatus('');
    setPage(1);
  };

  const handleMarkAsRead = async (id) => {
    const action = await dispatch(markAlertAsReadThunk(id));
    if (markAlertAsReadThunk.fulfilled.match(action)) {
      setStatusFeedback('Notification marked as read.');
      dispatch(fetchAlertCountsThunk());
      if (selectedReadStatus === 'false') {
        if (alerts.length <= 1 && page > 1) {
          setPage((prev) => prev - 1);
        } else {
          loadAlerts(page);
        }
      }
    }
  };

  const handleDismiss = async (id) => {
    const action = await dispatch(dismissAlertThunk(id));
    if (dismissAlertThunk.fulfilled.match(action)) {
      setStatusFeedback('Notification dismissed.');
      dispatch(fetchAlertCountsThunk());
      if (alerts.length <= 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        loadAlerts(page);
      }
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Alerts"
        description="Real-time low-stock, expiring-soon, and expired inventory notifications generated from your current pantry stock."
      />

      {/* Live Unread & Active Counts Summary */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Card padding="sm" className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-text-secondary">
              Unread Notifications
            </p>
            <p className="mt-0.5 text-2xl font-bold text-text-primary">
              {unreadCount}
            </p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-primary-200 bg-primary-50 text-primary-700">
            <BellDot className="h-5 w-5" aria-hidden="true" />
          </span>
        </Card>

        <Card padding="sm" className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-text-secondary">
              Active Alerts
            </p>
            <p className="mt-0.5 text-2xl font-bold text-text-primary">
              {activeCount}
            </p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-border-subtle bg-surface-muted text-text-secondary">
            <Bell className="h-5 w-5" aria-hidden="true" />
          </span>
        </Card>
      </div>

      <AlertFilterBar
        selectedType={selectedType}
        onSelectType={handleSelectType}
        selectedReadStatus={selectedReadStatus}
        onSelectReadStatus={handleSelectReadStatus}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={handleClearFilters}
      />

      {statusFeedback && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-success-border bg-success-bg px-4 py-2.5 text-sm font-medium text-success-text"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{statusFeedback}</span>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-lg border border-danger-border bg-danger-bg px-4 py-2.5 text-sm font-medium text-danger-text"
        >
          <span>{actionError}</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => dispatch(clearAlertActionError())}
          >
            Dismiss
          </Button>
        </div>
      )}

      {/* Alerts Feed: Loading, Error, List, or Empty */}
      {isLoading && alerts.length === 0 ? (
        <LoadingState label="Loading notifications..." />
      ) : status === 'failed' ? (
        <ErrorState
          title="Unable to load notifications"
          message={error || 'An error occurred while fetching your alerts.'}
          onRetry={() => loadAlerts(page)}
        />
      ) : alerts.length > 0 ? (
        <div
          className={isLoading ? 'space-y-4 opacity-70 transition-opacity' : 'space-y-4'}
          aria-busy={isLoading}
        >
          <AlertList
            alerts={alerts}
            pendingActionById={pendingActionById}
            onMarkAsRead={handleMarkAsRead}
            onDismiss={handleDismiss}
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
                {pagination.totalItems === 1 ? 'alert' : 'alerts'} total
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
      ) : hasActiveFilters ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" aria-hidden="true" />}
          title="No matching alerts"
          description="No active notifications match your selected alert type or read status."
          action={
            <Button variant="secondary" onClick={handleClearFilters}>
              Clear Active Filters
            </Button>
          }
        />
      ) : (
        <EmptyState
          icon={<Bell className="h-6 w-6" aria-hidden="true" />}
          title="All caught up"
          description="You have no active low-stock, expiring-soon, or expired inventory notifications."
        />
      )}
    </div>
  );
}
