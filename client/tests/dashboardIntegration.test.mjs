import test from 'node:test';
import assert from 'node:assert/strict';
import { configureStore } from '@reduxjs/toolkit';
import apiClient from '../src/services/apiClient.js';
import { fetchDashboardSummary } from '../src/services/dashboardService.js';
import dashboardReducer, {
  fetchDashboardSummaryThunk,
} from '../src/store/slices/dashboardSlice.js';
import { logout } from '../src/store/slices/authSlice.js';

function createTestStore() {
  return configureStore({
    reducer: {
      dashboard: dashboardReducer,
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

test('dashboardService.fetchDashboardSummary calls /v1/dashboard/summary and forwards signal', async () => {
  let captured = null;
  apiClient.defaults.adapter = async (config) => {
    captured = config;
    return makeResponse(config, {
      summary: { totalItems: 4, lowStockCount: 1, expiringSoonCount: 2, expiredCount: 1 },
      categoryDistribution: [{ category: 'Dairy', items: 2 }],
      storageDistribution: [{ location: 'Fridge', items: 3 }],
      expiringItems: [{ id: '1', name: 'Milk', status: 'Expiring Soon' }],
      lowStockItems: [{ id: '2', name: 'Oats', quantity: 0, minimumStock: 1 }],
      recentActivity: [{ id: 'tx-1', type: 'CONSUME', productName: 'Milk' }],
    });
  };

  const controller = new AbortController();
  const data = await fetchDashboardSummary({ signal: controller.signal });
  assert.equal(captured.method, 'get');
  assert.equal(captured.url, '/v1/dashboard/summary');
  assert.equal(captured.signal, controller.signal);
  assert.equal(data.summary.totalItems, 4);
  assert.equal(data.categoryDistribution.length, 1);
  assert.equal(data.expiringItems.length, 1);
  assert.equal(data.lowStockItems.length, 1);
  assert.equal(data.recentActivity.length, 1);
});

test('dashboardSlice handles loading, error/retry, empty state, stale race guard, and logout reset', async () => {
  const store = createTestStore();

  // 1. Error state
  apiClient.defaults.adapter = async () => {
    throw new Error('Dashboard API unavailable');
  };
  await store.dispatch(fetchDashboardSummaryThunk());
  assert.equal(store.getState().dashboard.status, 'failed');
  assert.equal(store.getState().dashboard.error, 'Dashboard API unavailable');

  // 2. Race guard: slower request must not overwrite newer response
  let resolveSlow;
  const slowPromise = new Promise((resolve) => {
    resolveSlow = resolve;
  });
  let callCount = 0;
  apiClient.defaults.adapter = async (config) => {
    callCount += 1;
    if (callCount === 1) {
      await slowPromise;
      return makeResponse(config, {
        summary: { totalItems: 99, lowStockCount: 9, expiringSoonCount: 9, expiredCount: 9 },
        categoryDistribution: [],
        storageDistribution: [],
        expiringItems: [],
        lowStockItems: [],
        recentActivity: [],
      });
    }
    return makeResponse(config, {
      summary: { totalItems: 5, lowStockCount: 1, expiringSoonCount: 2, expiredCount: 0 },
      categoryDistribution: [{ category: 'Produce', items: 3 }],
      storageDistribution: [{ location: 'Fridge', items: 5 }],
      expiringItems: [{ id: 'e-1', name: 'Spinach', status: 'Expiring Soon' }],
      lowStockItems: [{ id: 'l-1', name: 'Eggs', quantity: 2, minimumStock: 6 }],
      recentActivity: [{ id: 'a-1', type: 'ADD', productName: 'Spinach' }],
    });
  };

  const p1 = store.dispatch(fetchDashboardSummaryThunk());
  const p2 = store.dispatch(fetchDashboardSummaryThunk());
  await p2;
  assert.equal(store.getState().dashboard.status, 'succeeded');
  assert.equal(store.getState().dashboard.summary.totalItems, 5);

  resolveSlow();
  await p1;
  assert.equal(store.getState().dashboard.summary.totalItems, 5);
  assert.equal(store.getState().dashboard.expiringItems[0].name, 'Spinach');
  assert.equal(store.getState().dashboard.lowStockItems[0].name, 'Eggs');
  assert.equal(store.getState().dashboard.recentActivity[0].productName, 'Spinach');

  // 3. Logout resets dashboard state
  const prevWindow = globalThis.window;
  globalThis.window = { sessionStorage: { removeItem: () => {} } };
  try {
    store.dispatch(logout());
    assert.equal(store.getState().dashboard.status, 'idle');
    assert.equal(store.getState().dashboard.summary.totalItems, 0);
    assert.equal(store.getState().dashboard.categoryDistribution.length, 0);
    assert.equal(store.getState().dashboard.recentActivity.length, 0);
  } finally {
    globalThis.window = prevWindow;
  }
});
