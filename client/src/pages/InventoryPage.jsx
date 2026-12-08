import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { Search, RotateCcw, Package } from 'lucide-react';
import { Button, Input, Select, Card, Badge } from '../components/ui';
import { PageHeader, EmptyState } from '../components/common';
import {
  InventorySummaryStrip,
  InventoryList,
} from '../features/inventory/components';
import {
  selectInventoryItems,
  selectStorageLocations,
} from '../store/slices/inventorySlice';
import { selectGroceryCategories } from '../store/slices/grocerySlice';

export default function InventoryPage() {
  const inventoryItems = useSelector(selectInventoryItems);
  const storageLocations = useSelector(selectStorageLocations);
  const categories = useSelector(selectGroceryCategories);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return inventoryItems.filter((item) => {
      const matchesSearch =
        !query || item.productName.toLowerCase().includes(query);
      const matchesLocation =
        !selectedLocation || item.storageLocation === selectedLocation;
      const matchesCategory =
        !selectedCategory || item.category === selectedCategory;
      return matchesSearch && matchesLocation && matchesCategory;
    });
  }, [inventoryItems, searchQuery, selectedLocation, selectedCategory]);

  const hasActiveFilters = Boolean(
    searchQuery.trim() || selectedLocation || selectedCategory
  );

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedLocation('');
    setSelectedCategory('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory"
        badge={<Badge variant="primary">Demo Preview</Badge>}
        description="User-specific stock records referencing catalogue products (one record per product and expiry date). Values shown are illustrative placeholders."
      />

      <InventorySummaryStrip items={inventoryItems} />

      {/* Search, Storage Location, and Category Filters */}
      <Card padding="sm">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-4">
            <Input
              label="Search Inventory"
              placeholder="Search by product name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
          <div className="sm:col-span-3">
            <Select
              label="Storage Location"
              options={[
                { value: '', label: 'All Locations' },
                ...storageLocations.map((loc) => ({
                  value: loc,
                  label: loc,
                })),
              ]}
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
            />
          </div>
          <div className="sm:col-span-3">
            <Select
              label="Category"
              options={[
                { value: '', label: 'All Categories' },
                ...categories.map((cat) => ({
                  value: cat,
                  label: cat,
                })),
              ]}
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <Button
              variant="outline"
              className="w-full"
              disabled={!hasActiveFilters}
              onClick={handleClearFilters}
              leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
            >
              Clear
            </Button>
          </div>
        </div>
      </Card>

      {/* Inventory Table / Mobile Cards or Empty State */}
      {filteredItems.length > 0 ? (
        <InventoryList items={filteredItems} />
      ) : (
        <EmptyState
          icon={<Package className="h-6 w-6" aria-hidden="true" />}
          title="No matching inventory records"
          description="No illustrative stock records match your current search, location, or category filter."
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
