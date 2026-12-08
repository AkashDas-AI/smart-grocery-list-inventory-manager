import { Package } from 'lucide-react';
import PlaceholderView from './PlaceholderView';

export default function InventoryPage() {
  return (
    <PlaceholderView
      title="Inventory"
      phaseLabel="Planned · Phase 7"
      description="User-specific pantry stock levels, storage locations, minimum thresholds, and expiry dates."
      icon={<Package className="h-6 w-6" aria-hidden="true" />}
      emptyTitle="Inventory Management Not Yet Implemented"
      emptyDescription="Stock-in, stock-out, quantity adjustments, and transaction history will be implemented in Phase 7."
    />
  );
}
