import { Bell, AlertTriangle, Clock, AlertOctagon } from 'lucide-react';
import { Card } from '../../../components/ui';

export function AlertsSummaryStrip({ alerts }) {
  const total = alerts.length;
  const lowStock = alerts.filter((a) => a.category === 'Low Stock').length;
  const expiringSoon = alerts.filter((a) => a.category === 'Expiring Soon').length;
  const expired = alerts.filter((a) => a.category === 'Expired Items').length;

  const cards = [
    {
      label: 'Total Alerts',
      value: total,
      icon: Bell,
      tone: 'bg-primary-50 text-primary-700 border-primary-200',
    },
    {
      label: 'Low Stock',
      value: lowStock,
      icon: AlertTriangle,
      tone: 'bg-warning-bg text-warning-text border-warning-border',
    },
    {
      label: 'Expiring Soon',
      value: expiringSoon,
      icon: Clock,
      tone: 'bg-info-bg text-info-text border-info-border',
    },
    {
      label: 'Expired Items',
      value: expired,
      icon: AlertOctagon,
      tone: 'bg-danger-bg text-danger-text border-danger-border',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map((card) => {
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

export default AlertsSummaryStrip;
