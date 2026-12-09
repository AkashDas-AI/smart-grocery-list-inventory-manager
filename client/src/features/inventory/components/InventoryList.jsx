import {
  MapPin,
  Calendar,
  Pencil,
  Trash2,
  ArrowUpDown,
  History,
} from 'lucide-react';
import { Card, Badge, Button } from '../../../components/ui';
import { formatCurrency } from '../../../utils/formatters';

function formatPrice(value) {
  if (value === null || value === undefined) {
    return '—';
  }
  return formatCurrency(value);
}

function formatExpiry(value) {
  if (!value) {
    return 'No expiry';
  }
  return value;
}

export function InventoryList({
  items,
  onViewDetails,
  onUpdateQuantity,
  onEdit,
  onDelete,
}) {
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
                <th scope="col" className="px-4 py-3">Total Price</th>
                <th scope="col" className="px-4 py-3">Expiry Date</th>
                <th scope="col" className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {items.map((item) => {
                const productName = item.product?.name || 'Catalogue Product';
                const category = item.product?.category || 'Uncategorized';
                const unit = item.product?.unit || 'units';

                return (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-surface-muted/40"
                  >
                    <td className="max-w-xs px-4 py-3.5">
                      <p className="break-words font-medium text-text-primary">{productName}</p>
                      <div className="mt-1">
                        <Badge variant="primary" size="sm">
                          {category}
                        </Badge>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-text-primary">
                        {item.quantity} {unit}
                      </p>
                      <p className="text-xs text-text-muted">
                        Min: {item.minimumStock} {unit}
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
                        {formatExpiry(item.expiryDate)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => onUpdateQuantity?.(item)}
                          aria-label={`Update quantity for ${productName}`}
                          leftIcon={<ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />}
                        >
                          Stock
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onViewDetails?.(item)}
                          aria-label={`View details and history for ${productName}`}
                          leftIcon={<History className="h-3.5 w-3.5" aria-hidden="true" />}
                        >
                          History
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onEdit?.(item)}
                          aria-label={`Edit ${productName}`}
                          leftIcon={<Pencil className="h-3.5 w-3.5" aria-hidden="true" />}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onDelete?.(item)}
                          aria-label={`Delete ${productName}`}
                          className="text-danger-text hover:bg-danger-bg/60"
                          leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Mobile Card List */}
      <div className="grid grid-cols-1 gap-3 md:hidden">
        {items.map((item) => {
          const productName = item.product?.name || 'Catalogue Product';
          const category = item.product?.category || 'Uncategorized';
          const unit = item.product?.unit || 'units';

          return (
            <Card key={item.id} padding="sm" className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="break-words font-semibold text-text-primary">{productName}</p>
                  <p className="break-words text-xs text-text-muted">
                    {category} · {item.storageLocation}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-semibold text-text-primary">
                  {formatPrice(item.purchasePrice)}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-secondary">
                <span>
                  Stock: <strong>{item.quantity} {unit}</strong> (Min {item.minimumStock} {unit})
                </span>
                <span>Exp: {formatExpiry(item.expiryDate)}</span>
              </div>

              <div className="grid grid-cols-2 gap-2 border-t border-border-subtle pt-2.5">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onUpdateQuantity?.(item)}
                  aria-label={`Update quantity for ${productName}`}
                  leftIcon={<ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  Update Stock
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onViewDetails?.(item)}
                  aria-label={`View details and history for ${productName}`}
                  leftIcon={<History className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  History
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onEdit?.(item)}
                  aria-label={`Edit ${productName}`}
                  leftIcon={<Pencil className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  Edit
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onDelete?.(item)}
                  aria-label={`Delete ${productName}`}
                  className="border-danger-border text-danger-text hover:bg-danger-bg/60"
                  leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  Delete
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export default InventoryList;
