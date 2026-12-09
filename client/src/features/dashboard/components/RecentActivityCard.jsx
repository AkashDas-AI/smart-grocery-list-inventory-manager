import {
  PlusCircle,
  RefreshCw,
  MinusCircle,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from '../../../components/ui';

const ACTIVITY_META = {
  ADD: { label: 'Stock added', icon: PlusCircle },
  RESTOCK: { label: 'Restocked', icon: RefreshCw },
  CONSUME: { label: 'Consumed', icon: MinusCircle },
  ADJUST: { label: 'Adjusted', icon: SlidersHorizontal },
  EXPIRED_REMOVAL: { label: 'Expired removed', icon: Trash2 },
};

function formatActivityTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function RecentActivityCard({ activities = [] }) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <div>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>
            Latest inventory stock movements recorded on your account.
          </CardDescription>
        </div>
      </CardHeader>

      {activities.length === 0 ? (
        <div className="mt-2 flex flex-1 items-center justify-center rounded-lg border border-dashed border-border-subtle bg-surface-muted/30 px-4 py-8 text-center text-sm text-text-muted">
          No inventory stock movements have been recorded yet.
        </div>
      ) : (
        <ul className="divide-y divide-border-subtle">
          {activities.map((entry) => {
            const meta = ACTIVITY_META[entry.type] || {
              label: entry.type,
              icon: RefreshCw,
            };
            const Icon = meta.icon;
            const unit = entry.unit || 'units';

            return (
              <li
                key={entry.id}
                className="flex items-start gap-3 py-3 first:pt-1 last:pb-0"
              >
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-700">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm font-medium text-text-primary">
                      {meta.label}: {entry.productName}
                    </p>
                    <span className="text-xs text-text-muted">
                      {formatActivityTime(entry.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs text-text-secondary">
                    {entry.previousQuantity} → {entry.newQuantity} {unit}
                    {entry.note ? ` · ${entry.note}` : ''}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

export default RecentActivityCard;
