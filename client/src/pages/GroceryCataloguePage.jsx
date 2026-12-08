import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { Plus, Search, RotateCcw, Apple } from 'lucide-react';
import { Button, Input, Select, Card, Badge } from '../components/ui';
import { PageHeader, EmptyState } from '../components/common';
import {
  ProductCatalogueList,
  ProductFormModal,
} from '../features/grocery/components';
import {
  selectGroceryProducts,
  selectGroceryCategories,
} from '../store/slices/grocerySlice';

export default function GroceryCataloguePage() {
  const products = useSelector(selectGroceryProducts);
  const categories = useSelector(selectGroceryCategories);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.genericName.toLowerCase().includes(query);
      const matchesCategory =
        !selectedCategory || product.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, searchQuery, selectedCategory]);

  const hasActiveFilters = Boolean(searchQuery.trim() || selectedCategory);

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Grocery Catalogue"
        badge={<Badge variant="primary">Demo Preview</Badge>}
        description="Reusable product definitions (names, categories, tags, units, and shelf-life metadata). Separate from user-specific inventory stock."
        actions={
          <Button
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            onClick={() => setIsAddModalOpen(true)}
          >
            Add Product
          </Button>
        }
      />

      {/* Search & Category Filter */}
      <Card padding="sm">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-6">
            <Input
              label="Search Products"
              placeholder="Search by product or generic name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
          <div className="sm:col-span-4">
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

      {/* Product List or Empty State */}
      {filteredProducts.length > 0 ? (
        <ProductCatalogueList products={filteredProducts} />
      ) : (
        <EmptyState
          icon={<Apple className="h-6 w-6" aria-hidden="true" />}
          title="No matching catalogue products"
          description="No illustrative products match your current search or category filter."
          action={
            <Button variant="secondary" onClick={handleClearFilters}>
              Clear Active Filters
            </Button>
          }
        />
      )}

      <ProductFormModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />
    </div>
  );
}
