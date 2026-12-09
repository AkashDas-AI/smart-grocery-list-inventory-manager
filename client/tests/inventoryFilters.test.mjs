import test from 'node:test';
import assert from 'node:assert/strict';
import { configureStore } from '@reduxjs/toolkit';
import apiClient from '../src/services/apiClient.js';
import { fetchInventoryItems } from '../src/services/inventoryService.js';
import inventoryReducer, {
  fetchInventoryItemsThunk,
} from '../src/store/slices/inventorySlice.js';
import {
  parseInventorySearchParams,
  buildInventorySearchParams,
  buildActiveFilterChips,
} from '../src/features/inventory/utils/filterParams.js';

test('parseInventorySearchParams restores valid URL filters and ignores invalid values', () => {
  const params = new URLSearchParams(
    'search=%20milk%20&location=Fridge&category=Protein%20%26%20Meat&tags=Fresh,perishable,fresh&alert=expiringSoon&preset=cookTonight&sort=expiryDate&page=3&limit=25'
  );
  const parsed = parseInventorySearchParams(params);
  assert.deepEqual(parsed, {
    search: 'milk',
    location: 'Fridge',
    category: 'Protein & Meat',
    tags: ['fresh', 'perishable'],
    alert: 'expiringSoon',
    preset: 'cookTonight',
    sort: 'expiryDate',
    page: 3,
    limit: 25,
  });

  const badParams = new URLSearchParams(
    'location=Garage&category=Unknown&alert=bad&preset=nope&sort=hacked&page=-2&limit=999'
  );
  const parsedBad = parseInventorySearchParams(badParams);
  assert.deepEqual(parsedBad, {
    search: '',
    location: '',
    category: '',
    tags: [],
    alert: '',
    preset: '',
    sort: '',
    page: 1,
    limit: 10,
  });
});

test('buildInventorySearchParams and buildActiveFilterChips support chip removal and Clear All', () => {
  const filters = {
    search: 'apple',
    location: 'Pantry',
    category: 'Produce',
    tags: ['organic', 'fresh'],
    alert: 'lowStock',
    preset: 'quickRestock',
    sort: 'quantity',
    page: 2,
    limit: 10,
  };

  const urlParams = buildInventorySearchParams(filters);
  assert.equal(urlParams.get('search'), 'apple');
  assert.equal(urlParams.get('tags'), 'organic,fresh');
  assert.equal(urlParams.get('preset'), 'quickRestock');
  assert.equal(urlParams.get('page'), '2');
  assert.equal(urlParams.has('limit'), false); // omitted when equal to default 10

  const chips = buildActiveFilterChips(filters);
  assert.equal(chips.length, 8);
  assert.ok(chips.some((c) => c.key === 'preset' && c.label === 'Preset: Quick Restock'));
  assert.ok(chips.some((c) => c.key === 'tag' && c.value === 'organic'));
  assert.ok(chips.some((c) => c.key === 'tag' && c.value === 'fresh'));
});

test('fetchInventoryItems forwards filter/preset/sort params and omits whitespace-only search', async () => {
  const captured = [];
  apiClient.defaults.adapter = async (config) => {
    captured.push(config.params);
    return {
      data: {
        success: true,
        message: 'OK',
        data: {
          items: [],
          pagination: { page: 1, limit: 10, totalItems: 0, totalPages: 0, hasNextPage: false, hasPrevPage: false },
          summary: { totalItems: 4, lowStockCount: 1, expiringSoonCount: 1, expiredCount: 0 },
        },
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    };
  };

  await fetchInventoryItems({
    page: 1,
    limit: 10,
    search: '   ',
    location: 'Fridge',
    category: 'Dairy',
    tags: ['fresh', 'perishable'],
    alert: 'expiringSoon',
    preset: 'cookTonight',
    sort: 'expiryDate',
  });

  assert.deepEqual(captured[0], {
    page: 1,
    limit: 10,
    location: 'Fridge',
    category: 'Dairy',
    tags: 'fresh,perishable',
    alert: 'expiringSoon',
    preset: 'cookTonight',
    sort: 'expiryDate',
  });
  assert.equal('search' in captured[0], false);

  const store = configureStore({ reducer: { inventory: inventoryReducer } });
  await store.dispatch(fetchInventoryItemsThunk({ page: 1, limit: 10, search: 'milk' }));
  assert.deepEqual(store.getState().inventory.summary, {
    totalItems: 4,
    lowStockCount: 1,
    expiringSoonCount: 1,
    expiredCount: 0,
  });
});
