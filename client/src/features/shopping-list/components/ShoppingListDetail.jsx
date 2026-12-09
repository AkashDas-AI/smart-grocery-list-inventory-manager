import { useState } from 'react';
import { CheckCircle2, Circle, Plus } from 'lucide-react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  Badge,
  Button,
  Input,
} from '../../../components/ui';
import { cn } from '../../../utils/cn';
import { formatCurrency } from '../../../utils/formatters';

export function ShoppingListDetail({ list, onToggleItem }) {
  const [newItemName, setNewItemName] = useState('');
  const [itemError, setItemError] = useState('');
  const [itemPreviewNotice, setItemPreviewNotice] = useState('');

  if (!list) return null;

  const total = list.items.length;
  const completed = list.items.filter((i) => i.isPurchased).length;
  const estimatedTotal = list.items.reduce(
    (sum, item) => sum + (item.estimatedPrice || 0),
    0
  );

  const handlePreviewAddItem = (event) => {
    event.preventDefault();
    if (!newItemName.trim()) {
      setItemError('Enter an item name to preview.');
      setItemPreviewNotice('');
      return;
    }
    setItemError('');
    setItemPreviewNotice(
      `Presentation-only preview: "${newItemName.trim()}" validated locally, not saved to backend.`
    );
    setNewItemName('');
  };

  return (
    <Card className="space-y-5">
      <CardHeader className="mb-0 border-b border-border-subtle pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="break-words">{list.title}</CardTitle>
            <Badge variant="neutral" size="sm">
              Demo List
            </Badge>
          </div>
          <CardDescription className="mt-1">
            Created {list.createdAtLabel} · {completed} of {total} items checked ·
            Est. {formatCurrency(estimatedTotal)}
          </CardDescription>
        </div>
      </CardHeader>

      {/* Item List */}
      <ul className="divide-y divide-border-subtle" aria-label={`${list.title} items`}>
        {list.items.map((item) => (
          <li
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0"
          >
            <button
              type="button"
              onClick={() => onToggleItem(list.id, item.id)}
              aria-pressed={item.isPurchased}
              className="flex min-w-0 flex-1 items-center gap-3 rounded-md py-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 cursor-pointer"
            >
              {item.isPurchased ? (
                <CheckCircle2
                  className="h-5 w-5 shrink-0 text-primary-700"
                  aria-hidden="true"
                />
              ) : (
                <Circle
                  className="h-5 w-5 shrink-0 text-text-muted"
                  aria-hidden="true"
                />
              )}
              <div className="min-w-0 flex-1">
                <p
                  className={cn(
                    'break-words text-sm font-medium',
                    item.isPurchased
                      ? 'text-text-muted line-through'
                      : 'text-text-primary'
                  )}
                >
                  {item.name}
                </p>
                <p className="text-xs text-text-muted">
                  Qty: {item.quantity} {item.unit}
                  {typeof item.estimatedPrice === 'number' &&
                    ` · Est. ${formatCurrency(item.estimatedPrice)}`}
                </p>
              </div>
            </button>

            <Badge
              variant={item.isPurchased ? 'success' : 'neutral'}
              size="sm"
            >
              {item.isPurchased ? 'Purchased' : 'Pending'}
            </Badge>
          </li>
        ))}
      </ul>

      {/* Presentation-Only Add Item Preview */}
      <form
        onSubmit={handlePreviewAddItem}
        className="border-t border-border-subtle pt-4 space-y-2"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Input
              label="Add Item (Presentation Preview)"
              placeholder="e.g., Almond Butter"
              value={newItemName}
              onChange={(e) => {
                setNewItemName(e.target.value);
                if (itemError) setItemError('');
                if (itemPreviewNotice) setItemPreviewNotice('');
              }}
              error={itemError}
            />
          </div>
          <Button
            type="submit"
            variant="secondary"
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          >
            Add Item
          </Button>
        </div>

        {itemPreviewNotice && (
          <p role="status" aria-live="polite" className="text-xs text-info-text">
            {itemPreviewNotice}
          </p>
        )}
      </form>
    </Card>
  );
}

export default ShoppingListDetail;
