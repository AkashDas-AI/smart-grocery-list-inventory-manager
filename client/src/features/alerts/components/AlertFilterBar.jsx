import { RotateCcw } from 'lucide-react';
import { Card, Select, Button } from '../../../components/ui';
import { ALERT_TYPES, ALERT_TYPE_META } from '../constants';
import { cn } from '../../../utils/cn';

export function AlertFilterBar({
  selectedType,
  onSelectType,
  selectedReadStatus,
  onSelectReadStatus,
  hasActiveFilters,
  onClearFilters,
}) {
  const tabs = [
    { value: '', label: 'All Types' },
    ...ALERT_TYPES.map((type) => ({
      value: type,
      label: ALERT_TYPE_META[type].label,
    })),
  ];

  return (
    <Card padding="sm" className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter alerts by type"
        >
          {tabs.map((tab) => {
            const isActive = selectedType === tab.value;
            return (
              <button
                key={tab.value || 'ALL'}
                type="button"
                onClick={() => onSelectType(tab.value)}
                aria-pressed={isActive}
                className={cn(
                  'rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2',
                  isActive
                    ? 'border-primary-700 bg-primary-700 text-white'
                    : 'border-border-subtle bg-surface-card text-text-secondary hover:bg-surface-muted hover:text-text-primary'
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="w-full sm:w-44">
            <Select
              label="Read Status"
              options={[
                { value: '', label: 'All Alerts' },
                { value: 'false', label: 'Unread Only' },
                { value: 'true', label: 'Read Only' },
              ]}
              value={selectedReadStatus}
              onChange={(e) => onSelectReadStatus(e.target.value)}
            />
          </div>

          <Button
            variant="outline"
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
