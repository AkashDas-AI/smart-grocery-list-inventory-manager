import { GROCERY_CATEGORIES } from '../../grocery/constants.js';
import {
  STORAGE_LOCATIONS,
  DEFAULT_INVENTORY_PAGE_SIZE,
  INVENTORY_ALERT_OPTIONS,
  INVENTORY_PRESET_OPTIONS,
  INVENTORY_SORT_OPTIONS,
} from '../constants.js';

const VALID_ALERTS = new Set(INVENTORY_ALERT_OPTIONS.map((o) => o.value));
const VALID_PRESETS = new Set(INVENTORY_PRESET_OPTIONS.map((o) => o.value));
const VALID_SORTS = new Set(INVENTORY_SORT_OPTIONS.map((o) => o.value));

export function normalizeTagsList(raw) {
  if (!raw) return [];
  const rawList = Array.isArray(raw) ? raw : String(raw).split(',');
  const seen = new Set();
  const result = [];
  for (const part of rawList) {
    for (const piece of String(part).split(',')) {
      const tag = piece.trim().toLowerCase();
      if (!tag || seen.has(tag)) continue;
      seen.add(tag);
      result.push(tag);
    }
  }
  return result;
}

/**
 * Parses URLSearchParams into validated inventory filter state (URL is single source of truth).
 * @param {URLSearchParams} searchParams
 */
export function parseInventorySearchParams(searchParams) {
  const rawSearch = searchParams.get('search');
  const search = typeof rawSearch === 'string' ? rawSearch.trim() : '';

  const rawLocation = searchParams.get('location') || '';
  const location = STORAGE_LOCATIONS.includes(rawLocation) ? rawLocation : '';

  const rawCategory = searchParams.get('category') || '';
  const category = GROCERY_CATEGORIES.includes(rawCategory) ? rawCategory : '';

  const rawTags = searchParams.getAll('tags');
  const tags = normalizeTagsList(rawTags);

  const rawAlert = searchParams.get('alert') || '';
  const alert = VALID_ALERTS.has(rawAlert) ? rawAlert : '';

  const rawPreset = searchParams.get('preset') || '';
  const preset = VALID_PRESETS.has(rawPreset) ? rawPreset : '';

  const rawSort = searchParams.get('sort') || '';
  const sort = VALID_SORTS.has(rawSort) ? rawSort : '';

  const parsedPage = Number.parseInt(searchParams.get('page') || '1', 10);
  const page = Number.isInteger(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

  const parsedLimit = Number.parseInt(
    searchParams.get('limit') || String(DEFAULT_INVENTORY_PAGE_SIZE),
    10
  );
  const limit =
    Number.isInteger(parsedLimit) && parsedLimit >= 1 && parsedLimit <= 100
      ? parsedLimit
      : DEFAULT_INVENTORY_PAGE_SIZE;

  return {
    search,
    location,
    category,
    tags,
    alert,
    preset,
    sort,
    page,
    limit,
  };
}

/**
 * Builds clean URLSearchParams omitting empty values and default page=1 / limit=DEFAULT.
 * @param {ReturnType<typeof parseInventorySearchParams>} filters
 */
export function buildInventorySearchParams(filters) {
  const next = new URLSearchParams();

  if (filters.search && filters.search.trim()) {
    next.set('search', filters.search.trim());
  }
  if (filters.location) {
    next.set('location', filters.location);
  }
  if (filters.category) {
    next.set('category', filters.category);
  }
  if (Array.isArray(filters.tags) && filters.tags.length > 0) {
    next.set('tags', filters.tags.join(','));
  }
  if (filters.alert) {
    next.set('alert', filters.alert);
  }
  if (filters.preset) {
    next.set('preset', filters.preset);
  }
  if (filters.sort) {
    next.set('sort', filters.sort);
  }
  if (filters.page && filters.page > 1) {
    next.set('page', String(filters.page));
  }
  if (filters.limit && filters.limit !== DEFAULT_INVENTORY_PAGE_SIZE) {
    next.set('limit', String(filters.limit));
  }

  return next;
}

/**
 * Builds removable active filter chips from parsed inventory filter state.
 * @param {ReturnType<typeof parseInventorySearchParams>} filters
 */
export function buildActiveFilterChips(filters) {
  const chips = [];

  if (filters.preset) {
    const presetMeta = INVENTORY_PRESET_OPTIONS.find(
      (p) => p.value === filters.preset
    );
    chips.push({
      key: 'preset',
      value: filters.preset,
      label: `Preset: ${presetMeta?.label || filters.preset}`,
    });
  }

  if (filters.search) {
    chips.push({
      key: 'search',
      value: filters.search,
      label: `Search: "${filters.search}"`,
    });
  }

  if (filters.location) {
    chips.push({
      key: 'location',
      value: filters.location,
      label: `Location: ${filters.location}`,
    });
  }

  if (filters.category) {
    chips.push({
      key: 'category',
      value: filters.category,
      label: `Category: ${filters.category}`,
    });
  }

  if (filters.alert) {
    const alertMeta = INVENTORY_ALERT_OPTIONS.find(
      (a) => a.value === filters.alert
    );
    chips.push({
      key: 'alert',
      value: filters.alert,
      label: `Alert: ${alertMeta?.label || filters.alert}`,
    });
  }

  if (Array.isArray(filters.tags)) {
    for (const tag of filters.tags) {
      chips.push({
        key: 'tag',
        value: tag,
        label: `Tag: #${tag}`,
      });
    }
  }

  if (filters.sort) {
    const sortMeta = INVENTORY_SORT_OPTIONS.find(
      (s) => s.value === filters.sort
    );
    chips.push({
      key: 'sort',
      value: filters.sort,
      label: `Sort: ${sortMeta?.label || filters.sort}`,
    });
  }

  return chips;
}
