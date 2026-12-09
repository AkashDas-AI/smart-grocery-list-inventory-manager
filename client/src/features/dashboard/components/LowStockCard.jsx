import { Card, CardHeader, CardTitle, CardDescription, Badge } from '../../../components/ui';

export function LowStockCard({ items = [] }) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <div>
          <CardTitle>Low-Stock Overview</CardTitle>
          <CardDescription>
            Items currently at or below their minimum stock threshold.
          </CardDescription>
        </div>
      </CardHeader>

      {items.length === 0 ? (
        <div className="mt-2 flex flex-1 items-center justify-center rounded-lg border border-dashed border-border-subtle bg-surface-muted/30 px-4 py-8 text-center text-sm text-text-muted">
          All inventory items are currently above their minimum stock thresholds.
        </div>
      ) : (
        <ul className="divide-y divide-border-subtle">
          {items.map((item) => {
            const isOut = item.quantity <= 0;
            return (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-1 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-text-primary">
                    {item.name}
                  </p>
                  <p className="text-xs text-text-muted">
                    {item.category} · {item.storageLocation} · Current:{' '}
                    {item.quantity} {item.unit} / Min: {item.minimumStock} {item.unit}
                  </p>
                </div>
                <Badge variant={isOut ? 'danger' : 'warning'} size="sm">
                  {isOut ? 'Out of Stock' : 'Low Stock'}
                </Badge>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

export default LowStockCard;
