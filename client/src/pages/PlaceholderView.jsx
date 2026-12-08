import { Badge } from '../components/ui';
import { PageHeader, EmptyState } from '../components/common';

export function PlaceholderView({ title, phaseLabel, description, icon, emptyTitle, emptyDescription }) {
  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        badge={<Badge variant="info">{phaseLabel}</Badge>}
        description={description}
      />
      <EmptyState
        icon={icon}
        title={emptyTitle}
        description={emptyDescription}
      />
    </div>
  );
}

export default PlaceholderView;
