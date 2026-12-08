import { Calendar } from 'lucide-react';
import { Card, Badge } from '../../../components/ui';
import { cn } from '../../../utils/cn';
import { formatCurrency } from '../../../utils/formatters';

export function ShoppingListCards({ lists, selectedListId, onSelectList }) {
  return (
    <div className="space-y-3" role="list" aria-label="Shopping lists">
      {lists.map((list) => {
        const total = list.items.length;
        const completed = list.items.filter((i) => i.isPurchased).length;
        const progressPercent = total > 0 ? Math.round((completed / total) * 100) : 0;
        const estimatedCost = list.items.reduce(
          (sum, item) => sum + (item.estimatedPrice || 0),
          0
        );
        const isSelected = list.id === selectedListId;

        return (
          <button
            key={list.id}
            type="button"
            onClick={() => onSelectList(list.id)}
            aria-pressed={isSelected}
            className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2 rounded-xl cursor-pointer"
          >
            <Card
              padding="sm"
              className={cn(
                'space-y-3 transition-colors',
                isSelected
                  ? 'border-primary-600 bg-primary-50/40'
                  : 'hover:border-border-strong hover:bg-surface-muted/40'
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-text-primary">
                    {list.title}
                  </p>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-text-muted">
                    <Calendar className="h-3 w-3" aria-hidden="true" />
                    {list.createdAtLabel}
                  </p>
                </div>
                <Badge
                  variant={completed === total && total > 0 ? 'success' : 'info'}
                  size="sm"
                >
                  {completed === total && total > 0 ? 'Completed' : list.status}
                </Badge>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-text-secondary">
                  <span>
                    {completed}/{total} items checked
                  </span>
                  <span className="font-semibold text-text-primary">
                    Est. {formatCurrency(estimatedCost)}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
                  <div
                    className="h-full rounded-full bg-primary-700 transition-all"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </Card>
          </button>
        );
      })}
    </div>
  );
}

export default ShoppingListCards;
