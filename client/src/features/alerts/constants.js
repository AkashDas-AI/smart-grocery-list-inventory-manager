export const ALERT_TYPES = Object.freeze([
  'LOW_STOCK',
  'EXPIRING_SOON',
  'EXPIRED',
]);

export const ALERT_TYPE_META = Object.freeze({
  LOW_STOCK: {
    label: 'Low Stock',
    badgeVariant: 'warning',
    iconTone: 'bg-warning-bg text-warning-text border-warning-border',
  },
  EXPIRING_SOON: {
    label: 'Expiring Soon',
    badgeVariant: 'info',
    iconTone: 'bg-info-bg text-info-text border-info-border',
  },
  EXPIRED: {
    label: 'Expired',
    badgeVariant: 'danger',
    iconTone: 'bg-danger-bg text-danger-text border-danger-border',
  },
});

export const DEFAULT_ALERTS_PAGE_SIZE = 10;
