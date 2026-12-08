import { CalendarDays } from 'lucide-react';
import { Badge } from '../components/ui';
import { PageHeader, SectionContainer } from '../components/common';
import {
  SummaryCards,
  CategoryOverviewChart,
  ExpiringSoonCard,
  LowStockCard,
  RecentActivityCard,
} from '../features/dashboard/components';
import {
  DEMO_SUMMARY_METRICS,
  DEMO_CATEGORY_DISTRIBUTION,
  DEMO_EXPIRING_ITEMS,
  DEMO_LOW_STOCK_ITEMS,
  DEMO_RECENT_ACTIVITY,
} from '../features/dashboard/data/dashboardDemoData';

export default function DashboardPage() {
  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        badge={<Badge variant="primary">Demo Preview</Badge>}
        description="Welcome back. Review your household grocery stock, category balance, and upcoming alerts at a glance. Values shown below are illustrative demonstration data."
        actions={
          <div className="inline-flex items-center gap-2 rounded-lg border border-border-subtle bg-surface-card px-3 py-1.5 text-xs font-medium text-text-secondary shadow-card">
            <CalendarDays className="h-4 w-4 text-primary-700" aria-hidden="true" />
            <span>{formattedDate}</span>
          </div>
        }
      />

      <SectionContainer
        title="Inventory Summary"
        description="Illustrative key metrics across your pantry and kitchen storage."
      >
        <SummaryCards metrics={DEMO_SUMMARY_METRICS} />
      </SectionContainer>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <CategoryOverviewChart data={DEMO_CATEGORY_DISTRIBUTION} />
        </div>
        <div className="lg:col-span-5">
          <ExpiringSoonCard items={DEMO_EXPIRING_ITEMS} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <LowStockCard items={DEMO_LOW_STOCK_ITEMS} />
        <RecentActivityCard activities={DEMO_RECENT_ACTIVITY} />
      </div>
    </div>
  );
}
