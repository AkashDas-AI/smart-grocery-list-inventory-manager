import {
  AlertTriangle,
  Clock,
  AlertOctagon,
  Check,
  X,
  MapPin,
  Calendar,
} from 'lucide-react';
import { Card, Badge, Button } from '../../../components/ui';
import { ALERT_TYPE_META } from '../constants';
import { cn } from '../../../utils/cn';

const TYPE_ICON = {
  LOW_STOCK: AlertTriangle,
  EXPIRING_SOON: Clock,
  EXPIRED: AlertOctagon,
};

function formatAlertDate(isoString) {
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

export function AlertList({
  alerts,
  pendingActionById = {},
  onMarkAsRead,
  onDismiss,
}) {
  return (
    <div className="space-y-3" role="list" aria-label="Inventory alerts">
      {alerts.map((alert) => {
        const meta =
          ALERT_TYPE_META[alert.type] || ALERT_TYPE_META.LOW_STOCK;
        const Icon = TYPE_ICON[alert.type] || AlertTriangle;
        const pendingAction = pendingActionById[alert.id];
        const isBusy = Boolean(pendingAction);
        const productName = alert.product?.name || alert.title;
        const unit = alert.product?.unit || 'units';

        return (
          <Card
            key={alert.id}
            padding="sm"
            role="listitem"
            className={cn(
              'flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between',
              !alert.isRead && 'border-primary-200 bg-primary-50/25'
            )}
          >
            <div className="flex min-w-0 flex-1 items-start gap-3.5">
              <span
                className={cn(
                  'mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border',
                  meta.iconTone
                )}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-text-primary">
                    {alert.title}
                  </p>
                  <Badge variant={meta.badgeVariant} size="sm">
                    {meta.label}
                  </Badge>
                  {!alert.isRead ? (
                    <Badge variant="primary" size="sm">
                      Unread
                    </Badge>
                  ) : (
                    <Badge variant="neutral" size="sm">
                      Read
                    </Badge>
                  )}
                </div>

                <p className="text-sm text-text-secondary">{alert.message}</p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted">
                  <span>
                    Product: <strong className="text-text-secondary">{productName}</strong>
                  </span>
                  {alert.inventory && (
                    <>
                      <span>
                        Stock:{' '}
                        <strong className="text-text-secondary">
                          {alert.inventory.quantity} {unit}
                        </strong>{' '}
                        (Min {alert.inventory.minimumStock} {unit})
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" aria-hidden="true" />
                        {alert.inventory.storageLocation}
                      </span>
                      {alert.inventory.expiryDate && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3" aria-hidden="true" />
                          Exp: {alert.inventory.expiryDate}
                        </span>
                      )}
                    </>
                  )}
                  <span>Updated: {formatAlertDate(alert.updatedAt || alert.createdAt)}</span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center justify-end gap-2 border-t border-border-subtle pt-2.5 sm:border-t-0 sm:pt-0">
              {!alert.isRead && (
                <Button
                  variant="outline"
                  size="sm"
                  loading={pendingAction === 'reading'}
                  disabled={isBusy}
                  onClick={() => onMarkAsRead?.(alert.id)}
                  aria-label={`Mark ${alert.title} as read`}
                  leftIcon={<Check className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  Mark as Read
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                loading={pendingAction === 'dismissing'}
                disabled={isBusy}
                onClick={() => onDismiss?.(alert.id)}
                aria-label={`Dismiss ${alert.title}`}
                className="text-text-secondary hover:bg-danger-bg/60 hover:text-danger-text"
                leftIcon={<X className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Dismiss
              </Button>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

export default AlertList;
