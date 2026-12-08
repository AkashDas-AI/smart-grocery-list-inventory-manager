import { Card, CardHeader, CardTitle, CardDescription, Badge } from '../../../components/ui';

export function LowStockCard({ items }) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <div>
          <CardTitle>Low-Stock Overview</CardTitle>
          <CardDescription>
            Illustrative items currently below their minimum stock threshold.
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
            className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-1 last:pb-0"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-text-primary">
                {item.name}
              </p>
              <p className="text-xs text-text-muted">
                {item.category} · Current: {item.currentQuantity} {item.unit} / Min:{' '}
                {item.minimumQuantity} {item.unit}
              </p>
            </div>
            <Badge variant={item.variant} size="sm">
              {item.status}
            </Badge>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default LowStockCard;
