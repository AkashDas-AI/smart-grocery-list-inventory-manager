import { AlertTriangle, Clock, AlertOctagon } from 'lucide-react';
import { Card, Badge } from '../../../components/ui';
import { cn } from '../../../utils/cn';

const CATEGORY_ICON = {
  'Low Stock': AlertTriangle,
  'Expiring Soon': Clock,
  'Expired Items': AlertOctagon,
};

const ICON_TONE = {
  warning: 'bg-warning-bg text-warning-text border-warning-border',
  info: 'bg-info-bg text-info-text border-info-border',
  danger: 'bg-danger-bg text-danger-text border-danger-border',
};

export function AlertList({ alerts }) {
  return (
    <div className="space-y-3" role="list" aria-label="Inventory alerts">
      {alerts.map((alert) => {
        const Icon = CATEGORY_ICON[alert.category] || AlertTriangle;
        const iconTone = ICON_TONE[alert.severityVariant] || ICON_TONE.warning;

        return (
          <Card key={alert.id} padding="sm" className="flex items-start gap-4">
            <span
              className={cn(
                'mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border',
                iconTone
              )}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>

            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-text-primary">
                    {alert.productName}
                  </p>
                  <Badge variant="neutral" size="sm">
                    {alert.category}
                  </Badge>
                  <Badge variant={alert.severityVariant} size="sm">
                    {alert.severity}
                  </Badge>
                </div>
                <span className="text-xs text-text-muted">{alert.createdAtLabel}</span>
              </div>

              <p className="text-xs font-medium text-text-secondary">
                {alert.metricLabel}
              </p>
              <p className="text-sm text-text-secondary">{alert.message}</p>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

export default AlertList;
