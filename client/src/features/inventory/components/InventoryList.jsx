import { MapPin, Calendar } from 'lucide-react';
import { Card, Badge } from '../../../components/ui';

function formatPrice(amount) {
  return `$${Number(amount).toFixed(2)}`;
}

export function InventoryList({ items }) {
  return (
    <div className="space-y-4">
      {/* Desktop / Tablet Table */}
      <Card padding="none" className="hidden md:block overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border-subtle bg-surface-muted/70 text-xs font-semibold uppercase tracking-wide text-text-secondary">
                <th scope="col" className="px-4 py-3">Product</th>
                <th scope="col" className="px-4 py-3">Quantity / Min</th>
                <th scope="col" className="px-4 py-3">Location</th>
                <th scope="col" className="px-4 py-3">Purchase Price</th>
                <th scope="col" className="px-4 py-3">Expiry Date</th>
                <th scope="col" className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {items.map((item) => (
                <tr
                  key={item.id}
                  className="transition-colors hover:bg-surface-muted/40"
                >
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-text-primary">{item.productName}</p>
                    <p className="text-xs text-text-muted">{item.category}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-text-primary">
                      {item.quantity} {item.unit}
                    </p>
                    <p className="text-xs text-text-muted">
                      Min: {item.minimumStock} {item.unit}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-text-secondary">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
                      {item.storageLocation}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-medium text-text-secondary">
                    {formatPrice(item.purchasePrice)}
                  </td>
                  <td className="px-4 py-3.5 text-text-secondary">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
                      {item.expiryDate}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant={item.stockVariant} size="sm">
                        {item.stockStatus}
                      </Badge>
                      <Badge variant={item.expiryVariant} size="sm">
                        {item.expiryStatus}
                      </Badge>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Mobile Card List */}
      <div className="grid grid-cols-1 gap-3 md:hidden">
        {items.map((item) => (
          <Card key={item.id} padding="sm" className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold text-text-primary">{item.productName}</p>
                <p className="text-xs text-text-muted">
                  {item.category} · {item.storageLocation}
                </p>
              </div>
              <span className="text-sm font-semibold text-text-primary">
                {formatPrice(item.purchasePrice)}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-secondary">
              <span>
                Stock: <strong>{item.quantity} {item.unit}</strong> (Min {item.minimumStock} {item.unit})
              </span>
              <span>Exp: {item.expiryDate}</span>
            </div>

            <div className="flex flex-wrap gap-1.5 border-t border-border-subtle pt-2.5">
              <Badge variant={item.stockVariant} size="sm">
                {item.stockStatus}
              </Badge>
              <Badge variant={item.expiryVariant} size="sm">
                {item.expiryStatus}
              </Badge>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default InventoryList;
