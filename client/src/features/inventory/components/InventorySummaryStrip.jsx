import { Package, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
import { Card } from '../../../components/ui';

export function InventorySummaryStrip({ items }) {
  const totalCount = items.length;
  const normalCount = items.filter((i) => i.stockStatus === 'Normal Stock').length;
  const lowStockCount = items.filter((i) => i.stockStatus === 'Low Stock').length;
  const alertExpiryCount = items.filter(
    (i) => i.expiryStatus === 'Expiring Soon' || i.expiryStatus === 'Expired'
  ).length;

  const summaryCards = [
    {
      label: 'Stock Records',
      value: totalCount,
      icon: Package,
      tone: 'bg-primary-50 text-primary-700 border-primary-200',
    },
    {
      label: 'Normal Stock',
      value: normalCount,
      icon: CheckCircle2,
      tone: 'bg-success-bg text-success-text border-success-border',
    },
    {
      label: 'Low Stock',
      value: lowStockCount,
      icon: AlertTriangle,
      tone: 'bg-warning-bg text-warning-text border-warning-border',
    },
    {
      label: 'Expiring / Expired',
      value: alertExpiryCount,
      icon: Clock,
      tone: 'bg-danger-bg text-danger-text border-danger-border',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {summaryCards.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.label} padding="sm" className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-text-secondary">
                {card.label}
              </p>
              <p className="mt-0.5 text-2xl font-bold text-text-primary">{card.value}</p>
            </div>
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${card.tone}`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
          </Card>
        );
      })}
    </div>
  );
}

export default InventorySummaryStrip;
