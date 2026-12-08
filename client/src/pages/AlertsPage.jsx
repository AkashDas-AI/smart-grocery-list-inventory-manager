import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { Bell } from 'lucide-react';
import { Badge, Button } from '../components/ui';
import { PageHeader, EmptyState } from '../components/common';
import {
  AlertsSummaryStrip,
  AlertFilterBar,
  AlertList,
} from '../features/alerts/components';
import { selectAlerts } from '../store/slices/alertsSlice';

export default function AlertsPage() {
  const alerts = useSelector(selectAlerts);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredAlerts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return alerts.filter((alert) => {
      const matchesCategory =
        !selectedCategory || alert.category === selectedCategory;
      const matchesSearch =
        !query || alert.productName.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [alerts, selectedCategory, searchQuery]);

  const hasActiveFilters = Boolean(selectedCategory || searchQuery.trim());

  const handleClearFilters = () => {
    setSelectedCategory('');
    setSearchQuery('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Alerts"
        badge={<Badge variant="primary">Demo Preview</Badge>}
        description="Illustrative low-stock, expiring-soon, and expired inventory notifications. Automated alert generation will be implemented in Phase 8."
      />

      <AlertsSummaryStrip alerts={alerts} />

      <AlertFilterBar
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={handleClearFilters}
      />

      {filteredAlerts.length > 0 ? (
        <AlertList alerts={filteredAlerts} />
      ) : (
        <EmptyState
          icon={<Bell className="h-6 w-6" aria-hidden="true" />}
          title="No matching alerts"
          description="No illustrative alerts match your selected category or search query."
          action={
            <Button variant="secondary" onClick={handleClearFilters}>
              Clear Active Filters
            </Button>
          }
        />
      )}
    </div>
  );
}
