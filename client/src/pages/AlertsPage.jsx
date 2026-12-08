import { Bell } from 'lucide-react';
import PlaceholderView from './PlaceholderView';

export default function AlertsPage() {
  return (
    <PlaceholderView
      title="Alerts"
      phaseLabel="Planned · Phase 8"
      description="Monitor low-stock warnings, expiring-soon items, and expired inventory notifications."
      icon={<Bell className="h-6 w-6" aria-hidden="true" />}
      emptyTitle="Alerts & Notifications Not Yet Implemented"
      emptyDescription="Automated low-stock detection, expiry monitoring, and read/unread alert management will be implemented in Phase 8."
    />
  );
}
