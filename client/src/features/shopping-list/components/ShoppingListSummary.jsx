import { ShoppingCart, ListChecks, IndianRupee } from 'lucide-react';
import { Card } from '../../../components/ui';
import { formatCurrency } from '../../../utils/formatters';

export function ShoppingListSummary({ lists }) {
  const totalLists = lists.length;
  const allItems = lists.flatMap((l) => l.items);
  const pendingItems = allItems.filter((item) => !item.isPurchased).length;
  const estimatedSpend = allItems.reduce(
    (sum, item) => sum + (item.estimatedPrice || 0),
    0
  );

  const stats = [
    {
      label: 'Shopping Lists',
      value: totalLists,
      icon: ShoppingCart,
      tone: 'bg-primary-50 text-primary-700 border-primary-200',
    },
    {
      label: 'Pending Items',
      value: pendingItems,
      icon: ListChecks,
      tone: 'bg-warning-bg text-warning-text border-warning-border',
    },
    {
      label: 'Estimated Total',
      value: formatCurrency(estimatedSpend),
      icon: IndianRupee,
      tone: 'bg-info-bg text-info-text border-info-border',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.label} padding="sm" className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-text-secondary">{stat.label}</p>
              <p className="mt-0.5 text-2xl font-bold text-text-primary">{stat.value}</p>
            </div>
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${stat.tone}`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
          </Card>
        );
      })}
    </div>
  );
}

export default ShoppingListSummary;
