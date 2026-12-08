import { Apple } from 'lucide-react';
import PlaceholderView from './PlaceholderView';

export default function GroceryCataloguePage() {
  return (
    <PlaceholderView
      title="Grocery Catalogue"
      phaseLabel="Planned · Phase 6"
      description="Reusable product catalogue storing item names, generic names, categories, tags, units, and shelf-life metadata."
      icon={<Apple className="h-6 w-6" aria-hidden="true" />}
      emptyTitle="Grocery Catalogue Not Yet Implemented"
      emptyDescription="Product creation, editing, and catalogue management will be implemented in Phase 6."
    />
  );
}
