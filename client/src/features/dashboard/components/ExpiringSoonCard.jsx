import { Calendar } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, Badge } from '../../../components/ui';

export function ExpiringSoonCard({ items = [] }) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <div>
          <CardTitle>Expiring Soon &amp; Expired</CardTitle>
          <CardDescription>
            Items approaching or past their recorded expiry date.
          </CardDescription>
        </div>
      </CardHeader>

      {items.length === 0 ? (
        <div className="mt-2 flex flex-1 items-center justify-center rounded-lg border border-dashed border-border-subtle bg-surface-muted/30 px-4 py-8 text-center text-sm text-text-muted">
          No items are expired or expiring within the next 3 days.
        </div>
      ) : (
        <ul className="divide-y divide-border-subtle">
          {items.map((item) => {
            const badgeVariant = item.status === 'Expired' ? 'danger' : 'warning';
            return (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-1 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-text-primary">
                    {item.name}
                  </p>
                  <p className="text-xs text-text-muted">
                    {item.category} · {item.quantity} {item.unit} · {item.storageLocation}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <Badge variant={badgeVariant} size="sm">
                    {item.status}
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-xs text-text-muted">
                    <Calendar className="h-3 w-3" aria-hidden="true" />
                    {item.expiryDate || '—'}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

export default ExpiringSoonCard;
