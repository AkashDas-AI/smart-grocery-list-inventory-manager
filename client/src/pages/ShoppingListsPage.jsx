import { ShoppingCart } from 'lucide-react';
import PlaceholderView from './PlaceholderView';

export default function ShoppingListsPage() {
  return (
    <PlaceholderView
      title="Shopping Lists"
      phaseLabel="Planned · Upcoming Feature Phase"
      description="Manage planned grocery purchases and restock items for upcoming shopping trips."
      icon={<ShoppingCart className="h-6 w-6" aria-hidden="true" />}
      emptyTitle="Shopping Lists Not Yet Implemented"
      emptyDescription="List creation, item checkoffs, and restock integration will be implemented in a later phase."
    />
  );
}
