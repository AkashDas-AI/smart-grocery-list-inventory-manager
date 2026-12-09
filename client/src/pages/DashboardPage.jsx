import { useCallback, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { CalendarDays } from 'lucide-react';
import {
  PageHeader,
  SectionContainer,
  LoadingState,
  ErrorState,
} from '../components/common';
import {
  SummaryCards,
  CategoryOverviewChart,
  ExpiringSoonCard,
  LowStockCard,
  RecentActivityCard,
} from '../features/dashboard/components';
import {
  fetchDashboardSummaryThunk,
  selectDashboardSummary,
  selectDashboardCategoryDistribution,
  selectDashboardExpiringItems,
  selectDashboardLowStockItems,
  selectDashboardRecentActivity,
  selectDashboardStatus,
  selectDashboardError,
} from '../store/slices/dashboardSlice.js';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const summary = useSelector(selectDashboardSummary);
  const categoryDistribution = useSelector(selectDashboardCategoryDistribution);
  const expiringItems = useSelector(selectDashboardExpiringItems);
  const lowStockItems = useSelector(selectDashboardLowStockItems);
  const recentActivity = useSelector(selectDashboardRecentActivity);
  const status = useSelector(selectDashboardStatus);
  const error = useSelector(selectDashboardError);

  const loadDashboard = useCallback(() => {
    return dispatch(fetchDashboardSummaryThunk());
  }, [dispatch]);

  useEffect(() => {
    const promise = loadDashboard();
    return () => {
      promise.abort();
    };
  }, [loadDashboard]);

  const formattedDate = useMemo(
    () =>
      new Intl.DateTimeFormat('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date()),
    []
  );

  const summaryMetrics = useMemo(
    () => [
      {
        id: 'total-items',
        label: 'Total Inventory Items',
        value: summary.totalItems,
        helper: 'Active stock records',
        tone: 'primary',
      },
      {
        id: 'low-stock',
        label: 'Low Stock Items',
        value: summary.lowStockCount,
        helper: 'At or below minimum threshold',
        tone: 'warning',
      },
      {
        id: 'expiring-soon',
        label: 'Expiring Soon',
        value: summary.expiringSoonCount,
        helper: 'Today through next 3 days',
        tone: 'info',
      },
      {
        id: 'expired',
        label: 'Expired Items',
        value: summary.expiredCount,
        helper: 'Past recorded expiry date',
        tone: 'danger',
      },
    ],
    [summary]
  );

  const isLoading = status === 'loading';

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description="Review your household grocery stock, category balance, and upcoming alerts at a glance."
        actions={
          <div className="inline-flex items-center gap-2 rounded-lg border border-border-subtle bg-surface-card px-3 py-1.5 text-xs font-medium text-text-secondary shadow-card">
            <CalendarDays className="h-4 w-4 text-primary-700" aria-hidden="true" />
            <span>{formattedDate}</span>
          </div>
        }
      />

      {isLoading && status !== 'succeeded' ? (
        <LoadingState label="Loading dashboard summary..." />
      ) : status === 'failed' ? (
        <ErrorState
          title="Unable to load dashboard"
          message={error || 'An error occurred while loading your dashboard summary.'}
          onRetry={loadDashboard}
        />
      ) : (
        <>
          <SectionContainer
            title="Inventory Summary"
            description="Key metrics across your pantry, fridge, and freezer stock."
          >
            <SummaryCards metrics={summaryMetrics} />
          </SectionContainer>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <CategoryOverviewChart data={categoryDistribution} />
            </div>
            <div className="lg:col-span-5">
              <ExpiringSoonCard items={expiringItems} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <LowStockCard items={lowStockItems} />
            <RecentActivityCard activities={recentActivity} />
          </div>
        </>
      )}
    </div>
  );
}
