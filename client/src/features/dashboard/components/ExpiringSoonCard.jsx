import { Calendar } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, Badge } from '../../../components/ui';

export function ExpiringSoonCard({ items }) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <div>
          <CardTitle>Expiring Soon</CardTitle>
          <CardDescription>
            Illustrative items approaching or past their expiry date.
          </CardDescription>
        </div>
        <Badge variant="neutral" size="sm">
          Demo
        </Badge>
      </CardHeader>

      <ul className="divide-y divide-border-subtle">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-1 last:pb-0"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-text-primary">
                {item.name}
              </p>
              <p className="text-xs text-text-muted">
                {item.category} · {item.quantity}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1 shrink-0">
              <Badge variant={item.variant} size="sm">
                {item.status}
              </Badge>
              <span className="inline-flex items-center gap-1 text-xs text-text-muted">
                <Calendar className="h-3 w-3" aria-hidden="true" />
                {item.expiryDate}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default ExpiringSoonCard;
