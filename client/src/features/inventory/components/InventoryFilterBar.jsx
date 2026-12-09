import { useEffect, useState } from 'react';
import {
  Search,
  RotateCcw,
  Sparkles,
  Tag,
  X,
  Plus,
} from 'lucide-react';
import { Card, Input, Select, Button, Badge } from '../../../components/ui';
import { GROCERY_CATEGORIES } from '../../grocery/constants.js';
import {
  STORAGE_LOCATIONS,
  INVENTORY_ALERT_OPTIONS,
  INVENTORY_PRESET_OPTIONS,
  INVENTORY_SORT_OPTIONS,
} from '../constants.js';
import {
  buildActiveFilterChips,
  normalizeTagsList,
} from '../utils/filterParams.js';
import { cn } from '../../../utils/cn';

export function InventoryFilterBar({
  filters,
  onFilterChange,
  onTogglePreset,
  onAddTags,
  onRemoveChip,
  onClearAll,
}) {
  const [searchDraft, setSearchDraft] = useState(filters.search);
  const [tagDraft, setTagDraft] = useState('');

  // Keep local search draft synchronized with URL changes (e.g. Clear All, chip removal, browser back/forward)
  useEffect(() => {
    setSearchDraft(filters.search);
  }, [filters.search]);

  // Debounce search input by 300ms; ignore whitespace-only / unchanged trimmed values
  useEffect(() => {
    const trimmed = searchDraft.trim();
    if (trimmed === filters.search) {
      return undefined;
    }

    const timer = setTimeout(() => {
      onFilterChange('search', trimmed);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchDraft, filters.search, onFilterChange]);

  const activeChips = buildActiveFilterChips(filters);
  const activePresetMeta = INVENTORY_PRESET_OPTIONS.find(
    (p) => p.value === filters.preset
  );

  const handleAddTagSubmit = (event) => {
    event.preventDefault();
    const parsed = normalizeTagsList(tagDraft);
    if (parsed.length === 0) {
      setTagDraft('');
      return;
    }
    onAddTags(parsed);
    setTagDraft('');
  };

  return (
    <Card padding="sm" className="space-y-4">
      {/* Smart Presets */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-text-secondary">
            <Sparkles className="h-3.5 w-3.5 text-primary-700" aria-hidden="true" />
            Smart Presets
          </span>
          {activeChips.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearAll}
              leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Clear All
            </Button>
          )}
        </div>

        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Smart inventory presets"
        >
          {INVENTORY_PRESET_OPTIONS.map((preset) => {
            const isActive = filters.preset === preset.value;
            return (
              <button
                key={preset.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => onTogglePreset(preset.value)}
                className={cn(
                  'rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2',
                  isActive
                    ? 'border-primary-700 bg-primary-700 text-white'
                    : 'border-border-subtle bg-surface-card text-text-secondary hover:bg-surface-muted hover:text-text-primary'
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {activePresetMeta && (
          <p className="text-xs text-primary-800 bg-primary-50/70 border border-primary-200 rounded-md px-3 py-1.5">
            <strong>{activePresetMeta.label}:</strong> {activePresetMeta.description}
          </p>
        )}
      </div>

      {/* Primary Search & Dropdown Filters */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-4">
          <Input
            label="Search Inventory"
            placeholder="Search by name, generic name, or barcode..."
            value={searchDraft}
            onChange={(e) => setSearchDraft(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>

        <div className="lg:col-span-2">
          <Select
            label="Location"
            options={[
              { value: '', label: 'All Locations' },
              ...STORAGE_LOCATIONS.map((loc) => ({ value: loc, label: loc })),
            ]}
            value={filters.location}
            onChange={(e) => onFilterChange('location', e.target.value)}
          />
        </div>

        <div className="lg:col-span-2">
          <Select
            label="Category"
            options={[
              { value: '', label: 'All Categories' },
              ...GROCERY_CATEGORIES.map((cat) => ({ value: cat, label: cat })),
            ]}
            value={filters.category}
            onChange={(e) => onFilterChange('category', e.target.value)}
          />
        </div>

        <div className="lg:col-span-2">
          <Select
            label="Alert Status"
            options={[
              { value: '', label: 'All Alerts' },
              ...INVENTORY_ALERT_OPTIONS,
            ]}
            value={filters.alert}
            onChange={(e) => onFilterChange('alert', e.target.value)}
          />
        </div>

        <div className="lg:col-span-2">
          <Select
            label="Sort By"
            options={[
              { value: '', label: 'Default Order' },
              ...INVENTORY_SORT_OPTIONS,
            ]}
            value={filters.sort}
            onChange={(e) => onFilterChange('sort', e.target.value)}
          />
        </div>
      </div>

      {/* Multi-Tag Filter Input */}
      <form
        onSubmit={handleAddTagSubmit}
        className="flex flex-col gap-2 sm:flex-row sm:items-end"
      >
        <div className="flex-1 sm:max-w-sm">
          <Input
            label="Filter by Tags (matches all)"
            placeholder="e.g., perishable, organic"
            value={tagDraft}
            onChange={(e) => setTagDraft(e.target.value)}
            leftIcon={<Tag className="h-4 w-4" />}
          />
        </div>
        <Button
          type="submit"
          variant="outline"
          disabled={!tagDraft.trim()}
          leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
        >
          Add Tag
        </Button>
      </form>

      {/* Active Filter Chips */}
      {activeChips.length > 0 && (
        <div
          className="flex flex-wrap items-center gap-2 border-t border-border-subtle pt-3 text-xs"
          aria-label="Active inventory filters"
        >
          <span className="font-medium text-text-secondary">Active filters:</span>
          {activeChips.map((chip) => (
            <Badge
              key={`${chip.key}-${chip.value}`}
              variant={chip.key === 'preset' ? 'primary' : 'neutral'}
              size="sm"
              className="gap-1.5 pr-1.5"
            >
              <span>{chip.label}</span>
              <button
                type="button"
                onClick={() => onRemoveChip(chip)}
                aria-label={`Remove ${chip.label}`}
                className="rounded-full p-0.5 text-text-muted hover:bg-surface-muted hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 cursor-pointer"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </Card>
  );
}

export default InventoryFilterBar;
