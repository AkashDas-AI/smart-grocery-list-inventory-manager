import test from 'node:test';
import assert from 'node:assert/strict';
import { configureStore } from '@reduxjs/toolkit';
import axios from 'axios';
import apiClient, { setUnauthorizedHandler } from '../src/services/apiClient.js';
import {
  fetchInventoryItems,
  fetchInventoryItemById,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
  recordInventoryTransaction,
  fetchInventoryTransactions,
} from '../src/services/inventoryService.js';
import inventoryReducer, {
  fetchInventoryItemsThunk,
  fetchInventoryItemByIdThunk,
  createInventoryItemThunk,
  updateInventoryItemThunk,
  deleteInventoryItemThunk,
  recordInventoryTransactionThunk,
  fetchInventoryTransactionsThunk,
  clearInventoryMutationError,
  clearSelectedInventoryItem,
} from '../src/store/slices/inventorySlice.js';

function createTestStore() {
  return configureStore({
    reducer: {
      inventory: inventoryReducer,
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

function makeSampleInventory(id = 'inv-1', quantity = 5) {
  return {
    id,
    userId: 'user-1',
    productId: 'prod-1',
    product: {
      id: 'prod-1',
      name: 'Whole Milk',
      genericName: 'Milk',
      category: 'Dairy',
      unit: 'L',
      averageShelfLifeDays: 7,
      barcode: null,
    },
    quantity,
    minimumStock: 1,
    storageLocation: 'Fridge',
    purchasePrice: 4.5,
    expiryDate: '2026-12-20',
  };
}

test('inventoryService methods call expected endpoints, params, and unwrap data', async () => {
  const calls = [];
  apiClient.defaults.adapter = async (config) => {
    calls.push({
      method: config.method,
      url: config.url,
      params: config.params,
      data: config.data ? JSON.parse(config.data) : undefined,
    });
    if (config.url === '/v1/inventory' && config.method === 'get') {
      return makeResponse(config, {
        items: [makeSampleInventory()],
        pagination: { page: 2, limit: 10, totalItems: 11, totalPages: 2, hasNextPage: false, hasPrevPage: true },
      });
    }
    if (config.url === '/v1/inventory/inv-1' && config.method === 'get') {
      return makeResponse(config, { item: makeSampleInventory() });
    }
    if (config.url === '/v1/inventory' && config.method === 'post') {
      return makeResponse(config, { item: makeSampleInventory() }, 201);
    }
    if (config.url === '/v1/inventory/inv-1' && config.method === 'patch') {
      return makeResponse(config, { item: makeSampleInventory('inv-1', 8) });
    }
    if (config.url === '/v1/inventory/inv-1' && config.method === 'delete') {
      return makeResponse(config, { deletedId: 'inv-1' });
    }
    if (config.url === '/v1/inventory/inv-1/transactions' && config.method === 'post') {
      return makeResponse(
        config,
        {
          inventory: makeSampleInventory('inv-1', 8),
          transaction: { id: 'tx-1', type: 'ADD', quantityChange: 3, previousQuantity: 5, newQuantity: 8 },
        },
        201
      );
    }
    if (config.url === '/v1/inventory/inv-1/transactions' && config.method === 'get') {
      return makeResponse(config, {
        transactions: [{ id: 'tx-1', type: 'ADD', quantityChange: 3, previousQuantity: 5, newQuantity: 8 }],
        pagination: { page: 1, limit: 10, totalItems: 1, totalPages: 1, hasNextPage: false, hasPrevPage: false },
      });
    }
    return makeResponse(config, {});
  };

  const controller = new AbortController();
  const list = await fetchInventoryItems({ page: 2, limit: 10 }, { signal: controller.signal });
  assert.equal(list.items.length, 1);

  const single = await fetchInventoryItemById('inv-1');
  assert.equal(single.item.id, 'inv-1');

  const created = await createInventoryItem({ productId: 'prod-1', quantity: 5, storageLocation: 'Fridge' });
  assert.equal(created.item.id, 'inv-1');

  const updated = await updateInventoryItem('inv-1', { quantity: 8 });
  assert.equal(updated.item.quantity, 8);

  const deleted = await deleteInventoryItem('inv-1');
  assert.equal(deleted.deletedId, 'inv-1');

  const txRes = await recordInventoryTransaction('inv-1', { type: 'ADD', quantity: 3 });
  assert.equal(txRes.transaction.id, 'tx-1');

  const hist = await fetchInventoryTransactions('inv-1', { page: 1, limit: 10 }, { signal: controller.signal });
  assert.equal(hist.transactions.length, 1);

  assert.equal(calls.length, 7);
  assert.deepEqual(calls[0].params, { page: 2, limit: 10 });
  assert.deepEqual(calls[5].data, { type: 'ADD', quantity: 3 });
});

test('inventorySlice handles loading, error, stale race guard, and CRUD state updates', async () => {
  const store = createTestStore();

  // 1. Fetch failure sets failed status and error
  apiClient.defaults.adapter = async () => {
    throw new Error('Inventory API unreachable');
  };
  await store.dispatch(fetchInventoryItemsThunk({ page: 1, limit: 10 }));
  assert.equal(store.getState().inventory.status, 'failed');
  assert.equal(store.getState().inventory.error, 'Inventory API unreachable');

  // 2. Race guard: slower earlier request must not overwrite newer request
  let resolveSlow;
  const slowPromise = new Promise((resolve) => {
    resolveSlow = resolve;
  });
  let idx = 0;
  apiClient.defaults.adapter = async (config) => {
    idx += 1;
    if (idx === 1) {
      await slowPromise;
      return makeResponse(config, {
        items: [makeSampleInventory('stale-id', 99)],
        pagination: { page: 1, limit: 10, totalItems: 1, totalPages: 1, hasNextPage: false, hasPrevPage: false },
      });
    }
    return makeResponse(config, {
      items: [makeSampleInventory('fresh-id', 5)],
      pagination: { page: 1, limit: 10, totalItems: 1, totalPages: 1, hasNextPage: false, hasPrevPage: false },
    });
  };

  const p1 = store.dispatch(fetchInventoryItemsThunk({ page: 1, limit: 10 }));
  const p2 = store.dispatch(fetchInventoryItemsThunk({ page: 2, limit: 10 }));
  await p2;
  assert.equal(store.getState().inventory.items[0].id, 'fresh-id');
  resolveSlow();
  await p1;
  assert.equal(store.getState().inventory.items[0].id, 'fresh-id');

  // 3. Create, detail fetch, edit, delete
  apiClient.defaults.adapter = async (config) => {
    if (config.method === 'post') {
      return makeResponse(config, { item: makeSampleInventory('fresh-id', 5) }, 201);
    }
    if (config.method === 'get') {
      return makeResponse(config, { item: makeSampleInventory('fresh-id', 5) });
    }
    if (config.method === 'patch') {
      return makeResponse(config, { item: makeSampleInventory('fresh-id', 12) });
    }
    if (config.method === 'delete') {
      return makeResponse(config, { deletedId: 'fresh-id' });
    }
    return makeResponse(config, {});
  };

  await store.dispatch(createInventoryItemThunk({ productId: 'prod-1', quantity: 5, storageLocation: 'Fridge' }));
  await store.dispatch(fetchInventoryItemByIdThunk('fresh-id'));
  assert.equal(store.getState().inventory.selectedItem.id, 'fresh-id');

  await store.dispatch(updateInventoryItemThunk({ id: 'fresh-id', payload: { quantity: 12 } }));
  assert.equal(store.getState().inventory.items[0].quantity, 12);
  assert.equal(store.getState().inventory.selectedItem.quantity, 12);

  await store.dispatch(deleteInventoryItemThunk('fresh-id'));
  assert.equal(store.getState().inventory.items.length, 0);
  assert.equal(store.getState().inventory.selectedItem, null);
});

test('inventorySlice handles all 5 transaction types, ADJUST targetQuantity, and failed rollback safety', async () => {
  const store = createTestStore();
  const capturedBodies = [];

  apiClient.defaults.adapter = async (config) => {
    if (config.url === '/v1/inventory' && config.method === 'get') {
      return makeResponse(config, {
        items: [makeSampleInventory('inv-1', 5)],
        pagination: { page: 1, limit: 10, totalItems: 1, totalPages: 1, hasNextPage: false, hasPrevPage: false },
      });
    }
    if (config.url === '/v1/inventory/inv-1' && config.method === 'get') {
      return makeResponse(config, { item: makeSampleInventory('inv-1', 5) });
    }
    if (config.url === '/v1/inventory/inv-1/transactions' && config.method === 'get') {
      return makeResponse(config, {
        transactions: [],
        pagination: { page: 1, limit: 10, totalItems: 0, totalPages: 0, hasNextPage: false, hasPrevPage: false },
      });
    }
    if (config.url === '/v1/inventory/inv-1/transactions' && config.method === 'post') {
      const body = JSON.parse(config.data);
      capturedBodies.push(body);
      const nextQty =
        body.type === 'ADD'
          ? 8
          : body.type === 'RESTOCK'
            ? 12
            : body.type === 'CONSUME'
              ? 10
              : body.type === 'ADJUST'
                ? body.targetQuantity
                : 2;
      return makeResponse(
        config,
        {
          inventory: makeSampleInventory('inv-1', nextQty),
          transaction: {
            id: `tx-${capturedBodies.length}`,
            inventoryId: 'inv-1',
            type: body.type,
            quantityChange: 1,
            previousQuantity: 5,
            newQuantity: nextQty,
            note: body.note || '',
            createdAt: '2026-12-09T00:00:00.000Z',
          },
        },
        201
      );
    }
    return makeResponse(config, {});
  };

  await store.dispatch(fetchInventoryItemsThunk({ page: 1, limit: 10 }));
  await store.dispatch(fetchInventoryItemByIdThunk('inv-1'));
  await store.dispatch(fetchInventoryTransactionsThunk({ id: 'inv-1', page: 1 }));

  // All 5 operation types
  await store.dispatch(recordInventoryTransactionThunk({ id: 'inv-1', payload: { type: 'ADD', quantity: 3, note: 'Add note' } }));
  assert.equal(store.getState().inventory.items[0].quantity, 8);

  await store.dispatch(recordInventoryTransactionThunk({ id: 'inv-1', payload: { type: 'RESTOCK', quantity: 4 } }));
  assert.equal(store.getState().inventory.items[0].quantity, 12);

  await store.dispatch(recordInventoryTransactionThunk({ id: 'inv-1', payload: { type: 'CONSUME', quantity: 2 } }));
  assert.equal(store.getState().inventory.items[0].quantity, 10);

  await store.dispatch(recordInventoryTransactionThunk({ id: 'inv-1', payload: { type: 'ADJUST', targetQuantity: 4, note: 'Recount' } }));
  assert.equal(store.getState().inventory.items[0].quantity, 4);
  assert.deepEqual(capturedBodies[3], { type: 'ADJUST', targetQuantity: 4, note: 'Recount' });

  await store.dispatch(recordInventoryTransactionThunk({ id: 'inv-1', payload: { type: 'EXPIRED_REMOVAL', quantity: 2 } }));
  assert.equal(store.getState().inventory.items[0].quantity, 2);
  assert.equal(store.getState().inventory.transactions.length, 5);

  // Failed transaction must NOT corrupt existing inventory quantity
  apiClient.defaults.adapter = async () => {
    throw new Error('Insufficient stock');
  };
  await store.dispatch(recordInventoryTransactionThunk({ id: 'inv-1', payload: { type: 'CONSUME', quantity: 999 } }));
  assert.equal(store.getState().inventory.mutationError, 'Insufficient stock');
  assert.equal(store.getState().inventory.items[0].quantity, 2);

  store.dispatch(clearInventoryMutationError());
  assert.equal(store.getState().inventory.mutationError, null);

  store.dispatch(clearSelectedInventoryItem());
  assert.equal(store.getState().inventory.selectedItem, null);
  assert.equal(store.getState().inventory.transactions.length, 0);
});

test('apiClient invokes unauthorizedHandler on 401 for protected inventory endpoints', async () => {
  let unauthorizedCalled = false;
  setUnauthorizedHandler(() => {
    unauthorizedCalled = true;
  });

  // Mock window.sessionStorage for tokenStorage.js in Node environment
  const prevWindow = globalThis.window;
  let storedToken = 'fake-jwt-token';
  globalThis.window = {
    sessionStorage: {
      getItem: () => storedToken,
      setItem: (_k, v) => {
        storedToken = v;
      },
      removeItem: () => {
        storedToken = null;
      },
    },
  };

  apiClient.defaults.adapter = async (config) => {
    const err = new axios.AxiosError(
      'Unauthorized',
      'ERR_BAD_REQUEST',
      config,
      null,
      { status: 401, data: { message: 'Authentication token has expired.' } }
    );
    throw err;
  };

  try {
    await assert.rejects(() => fetchInventoryItems({ page: 1, limit: 10 }), {
      status: 401,
      message: 'Authentication token has expired.',
    });
    assert.equal(unauthorizedCalled, true);
    assert.equal(storedToken, null);
  } finally {
    setUnauthorizedHandler(null);
    globalThis.window = prevWindow;
  }
});
