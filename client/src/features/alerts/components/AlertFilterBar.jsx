import { Search, RotateCcw } from 'lucide-react';
import { Card, Input, Button } from '../../../components/ui';
import { DEMO_ALERT_CATEGORIES } from '../data/alertsDemoData';
import { cn } from '../../../utils/cn';

export function AlertFilterBar({
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  hasActiveFilters,
  onClearFilters,
}) {
  const tabs = ['All', ...DEMO_ALERT_CATEGORIES];

  return (
    <Card padding="sm" className="space-y-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter alerts by category">
        {tabs.map((tab) => {
          const isActive = (tab === 'All' && !selectedCategory) || selectedCategory === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => onSelectCategory(tab === 'All' ? '' : tab)}
              aria-pressed={isActive}
              className={cn(
                'rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2',
                isActive
                  ? 'border-primary-700 bg-primary-700 text-white'
                  : 'border-border-subtle bg-surface-card text-text-secondary hover:bg-surface-muted hover:text-text-primary'
              )}
            >
              {tab}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
        <div className="sm:col-span-9">
          <Input
            label="Search Alerts"
            placeholder="Search by grocery product name..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
        <div className="sm:col-span-3">
          <Button
            variant="outline"
            className="w-full"
            disabled={!hasActiveFilters}
            onClick={onClearFilters}
            leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
          >
            Clear Filters
          </Button>
        </div>
      </div>
    </Card>
  );
}

export default AlertFilterBar;
