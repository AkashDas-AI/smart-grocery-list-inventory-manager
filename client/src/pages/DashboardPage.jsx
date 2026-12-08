import { LayoutDashboard } from 'lucide-react';
import PlaceholderView from './PlaceholderView';

export default function DashboardPage() {
  return (
    <PlaceholderView
      title="Dashboard"
      phaseLabel="Planned · Phase 2 Task 3 & Phase 9"
      description="Central overview of inventory health, quick presets, and upcoming alerts."
      icon={<LayoutDashboard className="h-6 w-6" aria-hidden="true" />}
      emptyTitle="Dashboard Interface Not Yet Implemented"
      emptyDescription="Summary metrics, smart presets, and inventory charts will be built in upcoming tasks once data modules are connected."
    />
  );
}
