import { Package, AlertTriangle, Clock, AlertOctagon } from 'lucide-react';
import { Card } from '../../../components/ui';
import { cn } from '../../../utils/cn';

const TONE_STYLES = {
  primary: 'bg-primary-50 text-primary-700 border-primary-200',
  warning: 'bg-warning-bg text-warning-text border-warning-border',
  info: 'bg-info-bg text-info-text border-info-border',
  danger: 'bg-danger-bg text-danger-text border-danger-border',
};

const METRIC_ICONS = {
  'total-items': Package,
  'low-stock': AlertTriangle,
  'expiring-soon': Clock,
  expired: AlertOctagon,
};

export function SummaryCards({ metrics }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => {
        const Icon = METRIC_ICONS[metric.id] || Package;
        const iconTone = TONE_STYLES[metric.tone] || TONE_STYLES.primary;

        return (
          <Card key={metric.id} className="flex items-start justify-between gap-4">
            <div className="min-w-0 space-y-1">
              <p className="text-sm font-medium text-text-secondary">{metric.label}</p>
              <p className="text-3xl font-bold tracking-tight text-text-primary">
                {metric.value}
              </p>
              <p className="text-xs text-text-muted">{metric.helper}</p>
            </div>
            <div
              className={cn(
                'flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border',
                iconTone
              )}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
          </Card>
        );
      })}
    </div>
  );
}

export default SummaryCards;
