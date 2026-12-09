import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Plus,
  Search,
  RotateCcw,
  Apple,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { Button, Input, Select, Card, Badge } from '../components/ui';
import {
  PageHeader,
  EmptyState,
  LoadingState,
  ErrorState,
} from '../components/common';
import {
  ProductCatalogueList,
  ProductFormModal,
  DeleteProductModal,
} from '../features/grocery/components';
import { DEFAULT_GROCERY_PAGE_SIZE } from '../features/grocery/constants';
import {
  fetchGroceryItemsThunk,
  selectGroceryProducts,
  selectGroceryPagination,
  selectGroceryCategories,
  selectGroceryStatus,
  selectGroceryError,
} from '../store/slices/grocerySlice';

export default function GroceryCataloguePage() {
  const dispatch = useDispatch();
  const products = useSelector(selectGroceryProducts);
  const pagination = useSelector(selectGroceryPagination);
  const categories = useSelector(selectGroceryCategories);
  const status = useSelector(selectGroceryStatus);
  const error = useSelector(selectGroceryError);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [page, setPage] = useState(1);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);

  // Debounce search input; skip redundant state updates when trimmed query is unchanged
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === debouncedSearch) {
      return undefined;
    }

    const timer = setTimeout(() => {
      setDebouncedSearch(trimmed);
      setPage(1);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput, debouncedSearch]);

  const loadCatalogue = useCallback(
    (targetPage = page) => {
      return dispatch(
        fetchGroceryItemsThunk({
          page: targetPage,
          limit: DEFAULT_GROCERY_PAGE_SIZE,
          search: debouncedSearch,
          category: selectedCategory,
        })
      );
    },
    [dispatch, page, debouncedSearch, selectedCategory]
  );

  useEffect(() => {
    const requestPromise = loadCatalogue(page);
    return () => {
      requestPromise.abort();
    };
  }, [loadCatalogue, page]);

  const hasActiveFilters = Boolean(searchInput.trim() || selectedCategory);
  const isLoading = status === 'loading';

  const handleCategoryChange = (event) => {
    setSelectedCategory(event.target.value);
    setPage(1);
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setSelectedCategory('');
    setPage(1);
  };

  const handleOpenCreate = () => {
    setEditingItem(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingItem(null);
  };

  const handleDeleteSuccess = () => {
    // If the last item on a page > 1 was deleted, step back one page
    if (products.length <= 1 && page > 1) {
      setPage((prev) => prev - 1);
    } else {
      loadCatalogue(page);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Grocery Catalogue"
        description="Reusable product definitions (names, categories, tags, units, and shelf-life metadata). Separate from user-specific inventory stock."
        actions={
          <Button
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            onClick={handleOpenCreate}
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
              placeholder="Search by product, generic name, tag, or barcode..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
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
              onChange={handleCategoryChange}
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

        {(debouncedSearch || selectedCategory) && (
          <div
            className="mt-3 flex flex-wrap items-center gap-2 border-t border-border-subtle pt-3 text-xs"
            aria-label="Active catalogue filters"
          >
            <span className="font-medium text-text-secondary">Active filters:</span>
            {debouncedSearch && (
              <Badge variant="neutral" size="sm" className="gap-1.5 pr-1.5">
                <span>Search: &ldquo;{debouncedSearch}&rdquo;</span>
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    setDebouncedSearch('');
                    setPage(1);
                  }}
                  aria-label="Clear search filter"
                  className="rounded-full p-0.5 text-text-muted hover:bg-surface-muted hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 cursor-pointer"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </Badge>
            )}
            {selectedCategory && (
              <Badge variant="primary" size="sm" className="gap-1.5 pr-1.5">
                <span>Category: {selectedCategory}</span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('');
                    setPage(1);
                  }}
                  aria-label="Clear category filter"
                  className="rounded-full p-0.5 text-primary-700 hover:bg-primary-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 cursor-pointer"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </Badge>
            )}
          </div>
        )}
      </Card>

      {/* Catalogue States: Loading, Error, List, or Empty */}
      {isLoading && products.length === 0 ? (
        <LoadingState label="Loading grocery catalogue..." />
      ) : status === 'failed' ? (
        <ErrorState
          title="Unable to load grocery catalogue"
          message={error || 'An error occurred while fetching grocery items.'}
          onRetry={() => loadCatalogue(page)}
        />
      ) : products.length > 0 ? (
        <div
          className={isLoading ? 'space-y-4 opacity-70 transition-opacity' : 'space-y-4'}
          aria-busy={isLoading}
        >
          <ProductCatalogueList
            products={products}
            onEdit={handleOpenEdit}
            onDelete={(item) => setDeletingItem(item)}
          />

          {/* Server-Side Pagination Controls */}
          <Card padding="sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-text-secondary">
                Showing page{' '}
                <strong className="text-text-primary">{pagination.page}</strong>{' '}
                of{' '}
                <strong className="text-text-primary">
                  {Math.max(pagination.totalPages, 1)}
                </strong>{' '}
                ·{' '}
                <strong className="text-text-primary">
                  {pagination.totalItems}
                </strong>{' '}
                {pagination.totalItems === 1 ? 'item' : 'items'} total
              </p>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!pagination.hasPrevPage || isLoading}
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  leftIcon={<ChevronLeft className="h-4 w-4" aria-hidden="true" />}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!pagination.hasNextPage || isLoading}
                  onClick={() => setPage((prev) => prev + 1)}
                  rightIcon={<ChevronRight className="h-4 w-4" aria-hidden="true" />}
                >
                  Next
                </Button>
              </div>
            </div>
          </Card>
        </div>
      ) : hasActiveFilters ? (
        <EmptyState
          icon={<Apple className="h-6 w-6" aria-hidden="true" />}
          title="No matching catalogue products"
          description="No grocery items match your current search or category filter."
          action={
            <Button variant="secondary" onClick={handleClearFilters}>
              Clear Active Filters
            </Button>
          }
        />
      ) : (
        <EmptyState
          icon={<Apple className="h-6 w-6" aria-hidden="true" />}
          title="No grocery products yet"
          description="Add your first reusable product to start building the shared grocery catalogue."
          action={
            <Button
              variant="primary"
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              onClick={handleOpenCreate}
            >
              Add Product
            </Button>
          }
        />
      )}

      <ProductFormModal
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        initialItem={editingItem}
        onSuccess={() => loadCatalogue(page)}
      />

      <DeleteProductModal
        isOpen={Boolean(deletingItem)}
        item={deletingItem}
        onClose={() => setDeletingItem(null)}
        onSuccess={handleDeleteSuccess}
      />
    </div>
  );
}
