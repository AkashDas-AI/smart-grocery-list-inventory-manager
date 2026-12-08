import { PlusCircle, RefreshCw, ShoppingCart, Flag } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, Badge } from '../../../components/ui';

const ACTIVITY_ICONS = {
  add: PlusCircle,
  update: RefreshCw,
  list: ShoppingCart,
  restock: Flag,
};

export function RecentActivityCard({ activities }) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <div>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>
            Illustrative timeline of recent inventory and list actions.
          </CardDescription>
        </div>
        <Badge variant="neutral" size="sm">
          Demo
        </Badge>
      </CardHeader>

      <ul className="divide-y divide-border-subtle">
        {activities.map((entry) => {
          const Icon = ACTIVITY_ICONS[entry.type] || RefreshCw;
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
                    {entry.action}
                  </p>
                  <span className="text-xs text-text-muted">{entry.timeLabel}</span>
                </div>
                <p className="text-xs text-text-secondary">{entry.detail}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

export default RecentActivityCard;
