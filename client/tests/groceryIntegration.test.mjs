import test from 'node:test';
import assert from 'node:assert/strict';
import { configureStore } from '@reduxjs/toolkit';
import apiClient from '../src/services/apiClient.js';
import {
  fetchGroceryItems,
  createGroceryItem,
  updateGroceryItem,
  deleteGroceryItem,
} from '../src/services/groceryService.js';
import groceryReducer, {
  fetchGroceryItemsThunk,
  createGroceryItemThunk,
  updateGroceryItemThunk,
  deleteGroceryItemThunk,
  clearGroceryMutationError,
} from '../src/store/slices/grocerySlice.js';

function createTestStore() {
  return configureStore({
    reducer: {
      grocery: groceryReducer,
    },
  });
}

function makeResponse(config, data, status = 200) {
  return {
    data: { success: true, message: 'OK', data },
    status,
    statusText: 'OK',
    headers: {},
    config,
  };
}

test('groceryService.fetchGroceryItems omits blank search/category and trims active params', async () => {
  const captured = [];
  apiClient.defaults.adapter = async (config) => {
    captured.push(config);
    return makeResponse(config, {
      items: [{ id: '1', name: 'Apples', category: 'Produce', unit: 'kg' }],
      pagination: {
        page: 2,
        limit: 10,
        totalItems: 12,
        totalPages: 2,
        hasNextPage: false,
        hasPrevPage: true,
      },
    });
  };

  const controller = new AbortController();
  const res1 = await fetchGroceryItems(
    { page: 2, limit: 10, search: '   ', category: '' },
    { signal: controller.signal }
  );
  assert.equal(res1.items.length, 1);
  assert.deepEqual(captured[0].params, { page: 2, limit: 10 });
  assert.equal(captured[0].signal, controller.signal);

  await fetchGroceryItems({
    page: 1,
    limit: 10,
    search: '  apple  ',
    category: 'Protein & Meat',
  });
  assert.deepEqual(captured[1].params, {
    page: 1,
    limit: 10,
    search: 'apple',
    category: 'Protein & Meat',
  });
});

test('groceryService CRUD helpers call expected endpoints and unwrap data', async () => {
  const calls = [];
  apiClient.defaults.adapter = async (config) => {
    calls.push({ method: config.method, url: config.url });
    if (config.method === 'post') {
      return makeResponse(config, { item: { id: 'abc', name: 'Chicken' } }, 201);
    }
    if (config.method === 'patch') {
      return makeResponse(config, { item: { id: 'abc', name: 'Grilled Chicken' } });
    }
    if (config.method === 'delete') {
      return makeResponse(config, { deletedId: 'abc' });
    }
    return makeResponse(config, {});
  };

  const created = await createGroceryItem({ name: 'Chicken' });
  assert.equal(created.item.id, 'abc');

  const updated = await updateGroceryItem('abc', { name: 'Grilled Chicken' });
  assert.equal(updated.item.name, 'Grilled Chicken');

  const deleted = await deleteGroceryItem('abc');
  assert.equal(deleted.deletedId, 'abc');

  assert.deepEqual(calls, [
    { method: 'post', url: '/v1/grocery-items' },
    { method: 'patch', url: '/v1/grocery-items/abc' },
    { method: 'delete', url: '/v1/grocery-items/abc' },
  ]);
});

test('grocerySlice prevents stale async search response from overwriting newer results', async () => {
  const store = createTestStore();

  let resolveSlow;
  const slowPromise = new Promise((resolve) => {
    resolveSlow = resolve;
  });

  let callIndex = 0;
  apiClient.defaults.adapter = async (config) => {
    callIndex += 1;
    if (callIndex === 1) {
      await slowPromise;
      return makeResponse(config, {
        items: [{ id: 'stale', name: 'Stale Ap Result', category: 'Produce', unit: 'kg' }],
        pagination: { page: 1, limit: 10, totalItems: 1, totalPages: 1, hasNextPage: false, hasPrevPage: false },
      });
    }
    return makeResponse(config, {
      items: [{ id: 'fresh', name: 'Fresh Apple Result', category: 'Produce', unit: 'kg' }],
      pagination: { page: 1, limit: 10, totalItems: 1, totalPages: 1, hasNextPage: false, hasPrevPage: false },
    });
  };

  const firstDispatch = store.dispatch(fetchGroceryItemsThunk({ page: 1, limit: 10, search: 'ap' }));
  const secondDispatch = store.dispatch(fetchGroceryItemsThunk({ page: 1, limit: 10, search: 'apple' }));

  await secondDispatch;
  assert.equal(store.getState().grocery.status, 'succeeded');
  assert.equal(store.getState().grocery.items[0].id, 'fresh');

  // Resolve the older, slower request afterwards; it must NOT overwrite the newer state
  resolveSlow();
  await firstDispatch;

  assert.equal(store.getState().grocery.status, 'succeeded');
  assert.equal(store.getState().grocery.items.length, 1);
  assert.equal(store.getState().grocery.items[0].id, 'fresh');
});

test('grocerySlice ignores aborted fetch without entering failed state', async () => {
  const store = createTestStore();
  apiClient.defaults.adapter = (config) =>
    new Promise((_resolve, reject) => {
      config.signal?.addEventListener('abort', () => {
        const err = new Error('canceled');
        err.name = 'CanceledError';
        err.code = 'ERR_CANCELED';
        reject(err);
      });
    });

  const promise = store.dispatch(fetchGroceryItemsThunk({ page: 1, limit: 10 }));
  assert.equal(store.getState().grocery.status, 'loading');

  promise.abort();
  await promise;

  assert.notEqual(store.getState().grocery.status, 'failed');
  assert.equal(store.getState().grocery.error, null);
});

test('grocerySlice handles fetch failure, CRUD updates, and mutation error clearing', async () => {
  const store = createTestStore();

  apiClient.defaults.adapter = async () => {
    const err = new Error('Network unavailable');
    throw err;
  };

  await store.dispatch(fetchGroceryItemsThunk({ page: 1, limit: 10 }));
  assert.equal(store.getState().grocery.status, 'failed');
  assert.equal(store.getState().grocery.error, 'Network unavailable');

  // Recover with a valid fetch, then test create/update/delete
  apiClient.defaults.adapter = async (config) => {
    if (config.method === 'get') {
      return makeResponse(config, {
        items: [{ id: '1', name: 'Milk', category: 'Dairy', unit: 'L' }],
        pagination: { page: 1, limit: 10, totalItems: 1, totalPages: 1, hasNextPage: false, hasPrevPage: false },
      });
    }
    if (config.method === 'patch') {
      return makeResponse(config, {
        item: { id: '1', name: 'Whole Milk', category: 'Dairy', unit: 'L' },
      });
    }
    if (config.method === 'delete') {
      return makeResponse(config, { deletedId: '1' });
    }
    if (config.method === 'post') {
      const err = new Error('Duplicate barcode');
      throw err;
    }
    return makeResponse(config, {});
  };

  await store.dispatch(fetchGroceryItemsThunk({ page: 1, limit: 10 }));
  assert.equal(store.getState().grocery.status, 'succeeded');
  assert.equal(store.getState().grocery.items[0].name, 'Milk');

  await store.dispatch(updateGroceryItemThunk({ id: '1', payload: { name: 'Whole Milk' } }));
  assert.equal(store.getState().grocery.items[0].name, 'Whole Milk');

  await store.dispatch(createGroceryItemThunk({ name: 'Dup' }));
  assert.equal(store.getState().grocery.mutationError, 'Duplicate barcode');

  store.dispatch(clearGroceryMutationError());
  assert.equal(store.getState().grocery.mutationError, null);

  await store.dispatch(deleteGroceryItemThunk('1'));
  assert.equal(store.getState().grocery.items.length, 0);
});
