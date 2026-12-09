import { Barcode, Clock, Pencil, Trash2 } from 'lucide-react';
import { Card, Badge, Button } from '../../../components/ui';

function formatShelfLife(days) {
  if (days === null || days === undefined) {
    return '—';
  }
  return `${days} ${days === 1 ? 'day' : 'days'}`;
}

export function ProductCatalogueList({ products, onEdit, onDelete }) {
  return (
    <div className="space-y-4">
      {/* Desktop / Tablet Table */}
      <Card padding="none" className="hidden md:block overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border-subtle bg-surface-muted/70 text-xs font-semibold uppercase tracking-wide text-text-secondary">
                <th scope="col" className="px-4 py-3">Product</th>
                <th scope="col" className="px-4 py-3">Category</th>
                <th scope="col" className="px-4 py-3">Tags</th>
                <th scope="col" className="px-4 py-3">Unit</th>
                <th scope="col" className="px-4 py-3">Avg. Shelf Life</th>
                <th scope="col" className="px-4 py-3">Barcode</th>
                <th scope="col" className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {products.map((product) => (
                <tr
                  key={product.id}
                  className="transition-colors hover:bg-surface-muted/40"
                >
                  <td className="max-w-xs px-4 py-3.5">
                    <p className="break-words font-medium text-text-primary">{product.name}</p>
                    {product.genericName && (
                      <p className="break-words text-xs text-text-muted">
                        Generic: {product.genericName}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge variant="primary" size="sm">
                      {product.category}
                    </Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    {Array.isArray(product.tags) && product.tags.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {product.tags.map((tag) => (
                          <Badge key={tag} variant="neutral" size="sm">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs text-text-muted">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 font-medium text-text-secondary">
                    {product.unit}
                  </td>
                  <td className="px-4 py-3.5 text-text-secondary">
                    {product.averageShelfLifeDays !== null &&
                    product.averageShelfLifeDays !== undefined ? (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
                        {formatShelfLife(product.averageShelfLifeDays)}
                      </span>
                    ) : (
                      <span className="text-xs text-text-muted">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-text-muted">
                    {product.barcode ? (
                      <span className="inline-flex items-center gap-1 font-mono text-text-secondary">
                        <Barcode className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
                        {product.barcode}
                      </span>
                    ) : (
                      <span>—</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEdit?.(product)}
                        aria-label={`Edit ${product.name}`}
                        leftIcon={<Pencil className="h-3.5 w-3.5" aria-hidden="true" />}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDelete?.(product)}
                        aria-label={`Delete ${product.name}`}
                        className="text-danger-text hover:bg-danger-bg/60"
                        leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                      >
                        Delete
                      </Button>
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
        {products.map((product) => (
          <Card key={product.id} padding="sm" className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="break-words font-semibold text-text-primary">{product.name}</p>
                {product.genericName && (
                  <p className="break-words text-xs text-text-muted">
                    Generic: {product.genericName}
                  </p>
                )}
              </div>
              <Badge variant="primary" size="sm" className="shrink-0">
                {product.category}
              </Badge>
            </div>

            {Array.isArray(product.tags) && product.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {product.tags.map((tag) => (
                  <Badge key={tag} variant="neutral" size="sm">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-2.5 text-xs text-text-secondary">
              <span>Unit: <strong>{product.unit}</strong></span>
              <span>Shelf life: <strong>{formatShelfLife(product.averageShelfLifeDays)}</strong></span>
              {product.barcode && (
                <span className="font-mono text-text-muted">{product.barcode}</span>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border-subtle pt-2.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit?.(product)}
                aria-label={`Edit ${product.name}`}
                leftIcon={<Pencil className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Edit
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onDelete?.(product)}
                aria-label={`Delete ${product.name}`}
                className="border-danger-border text-danger-text hover:bg-danger-bg/60"
                leftIcon={<Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Delete
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default ProductCatalogueList;
