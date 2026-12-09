import test from 'node:test';
import assert from 'node:assert/strict';
import { configureStore } from '@reduxjs/toolkit';
import apiClient from '../src/services/apiClient.js';
import {
  fetchAlerts,
  fetchAlertCounts,
  markAlertAsRead,
  dismissAlert,
} from '../src/services/alertService.js';
import alertsReducer, {
  fetchAlertsThunk,
  fetchAlertCountsThunk,
  markAlertAsReadThunk,
  dismissAlertThunk,
  clearAlertActionError,
} from '../src/store/slices/alertsSlice.js';
import { logout } from '../src/store/slices/authSlice.js';

function createTestStore() {
  return configureStore({
    reducer: {
      alerts: alertsReducer,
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

function makeSampleAlert(id = 'alert-1', overrides = {}) {
  return {
    id,
    userId: 'user-1',
    inventoryId: 'inv-1',
    productId: 'prod-1',
    product: { id: 'prod-1', name: 'Whole Milk', category: 'Dairy', unit: 'L' },
    inventory: {
      id: 'inv-1',
      quantity: 1,
      minimumStock: 2,
      storageLocation: 'Fridge',
      expiryDate: '2026-12-12',
    },
    type: 'LOW_STOCK',
    title: 'Low stock: Whole Milk',
    message: 'Whole Milk is at 1 L (minimum threshold: 2 L).',
    isActive: true,
    isRead: false,
    isDismissed: false,
    resolvedAt: null,
    createdAt: '2026-12-09T10:00:00.000Z',
    updatedAt: '2026-12-09T10:00:00.000Z',
    ...overrides,
  };
}

test('alertService calls expected endpoints, forwards filters/signal, and unwraps data', async () => {
  const calls = [];
  apiClient.defaults.adapter = async (config) => {
    calls.push({
      method: config.method,
      url: config.url,
      params: config.params,
      signal: config.signal,
    });
    if (config.url === '/v1/alerts') {
      return makeResponse(config, {
        alerts: [makeSampleAlert()],
        pagination: { page: 1, limit: 10, totalItems: 1, totalPages: 1, hasNextPage: false, hasPrevPage: false },
      });
    }
    if (config.url === '/v1/alerts/unread-count') {
      return makeResponse(config, { unreadCount: 3, activeCount: 5 });
    }
    if (config.url === '/v1/alerts/alert-1/read') {
      return makeResponse(config, { alert: makeSampleAlert('alert-1', { isRead: true }) });
    }
    if (config.url === '/v1/alerts/alert-1/dismiss') {
      return makeResponse(config, { alert: makeSampleAlert('alert-1', { isRead: true, isDismissed: true }) });
    }
    return makeResponse(config, {});
  };

  const controller = new AbortController();
  const feed = await fetchAlerts(
    { page: 1, limit: 10, type: 'LOW_STOCK', isRead: 'false' },
    { signal: controller.signal }
  );
  assert.equal(feed.alerts.length, 1);
  assert.deepEqual(calls[0].params, {
    page: 1,
    limit: 10,
    isDismissed: 'false',
    isActive: 'true',
    type: 'LOW_STOCK',
    isRead: 'false',
  });
  assert.equal(calls[0].signal, controller.signal);

  const counts = await fetchAlertCounts({ signal: controller.signal });
  assert.equal(counts.unreadCount, 3);
  assert.equal(counts.activeCount, 5);

  const readRes = await markAlertAsRead('alert-1');
  assert.equal(readRes.alert.isRead, true);

  const dismissRes = await dismissAlert('alert-1');
  assert.equal(dismissRes.alert.isDismissed, true);

  assert.deepEqual(
    calls.map((c) => `${c.method.toUpperCase()} ${c.url}`),
    [
      'GET /v1/alerts',
      'GET /v1/alerts/unread-count',
      'PATCH /v1/alerts/alert-1/read',
      'PATCH /v1/alerts/alert-1/dismiss',
    ]
  );
});

test('alertsSlice handles loading, error, empty, pagination, and stale request race guard', async () => {
  const store = createTestStore();

  // 1. Failure state
  apiClient.defaults.adapter = async () => {
    throw new Error('Alerts service unavailable');
  };
  await store.dispatch(fetchAlertsThunk({ page: 1, limit: 10 }));
  assert.equal(store.getState().alerts.status, 'failed');
  assert.equal(store.getState().alerts.error, 'Alerts service unavailable');

  // 2. Stale async race guard: slower earlier response must not overwrite newer response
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
        alerts: [makeSampleAlert('stale-alert')],
        pagination: { page: 1, limit: 10, totalItems: 1, totalPages: 1, hasNextPage: false, hasPrevPage: false },
      });
    }
    return makeResponse(config, {
      alerts: [makeSampleAlert('fresh-alert', { type: 'EXPIRED' })],
      pagination: { page: 2, limit: 10, totalItems: 11, totalPages: 2, hasNextPage: false, hasPrevPage: true },
    });
  };

  const p1 = store.dispatch(fetchAlertsThunk({ page: 1, limit: 10 }));
  const p2 = store.dispatch(fetchAlertsThunk({ page: 2, limit: 10, type: 'EXPIRED' }));
  await p2;
  assert.equal(store.getState().alerts.items[0].id, 'fresh-alert');
  assert.equal(store.getState().alerts.pagination.page, 2);

  resolveSlow();
  await p1;
  assert.equal(store.getState().alerts.items[0].id, 'fresh-alert');
  assert.equal(store.getState().alerts.status, 'succeeded');

  // 3. Empty feed state
  apiClient.defaults.adapter = async (config) =>
    makeResponse(config, {
      alerts: [],
      pagination: { page: 1, limit: 10, totalItems: 0, totalPages: 0, hasNextPage: false, hasPrevPage: false },
    });
  await store.dispatch(fetchAlertsThunk({ page: 1, limit: 10 }));
  assert.equal(store.getState().alerts.items.length, 0);
  assert.equal(store.getState().alerts.pagination.totalItems, 0);
});

test('alertsSlice updates unread counts and preserves lifecycle semantics on read, dismiss, error, and logout', async () => {
  const store = createTestStore();

  apiClient.defaults.adapter = async (config) => {
    if (config.url === '/v1/alerts') {
      return makeResponse(config, {
        alerts: [
          makeSampleAlert('a-1', { isRead: false }),
          makeSampleAlert('a-2', { isRead: false, type: 'EXPIRING_SOON' }),
        ],
        pagination: { page: 1, limit: 10, totalItems: 2, totalPages: 1, hasNextPage: false, hasPrevPage: false },
      });
    }
    if (config.url === '/v1/alerts/unread-count') {
      return makeResponse(config, { unreadCount: 2, activeCount: 2 });
    }
    if (config.url === '/v1/alerts/a-1/read') {
      return makeResponse(config, {
        alert: makeSampleAlert('a-1', { isRead: true, isActive: true, isDismissed: false }),
      });
    }
    if (config.url === '/v1/alerts/a-1/dismiss') {
      return makeResponse(config, {
        alert: makeSampleAlert('a-1', { isRead: true, isActive: true, isDismissed: true }),
      });
    }
    return makeResponse(config, {});
  };

  await store.dispatch(fetchAlertsThunk({ page: 1, limit: 10 }));
  await store.dispatch(fetchAlertCountsThunk());
  assert.equal(store.getState().alerts.unreadCount, 2);
  assert.equal(store.getState().alerts.activeCount, 2);

  // Mark a-1 as read: isRead=true, isActive stays true, unreadCount decrements to 1
  await store.dispatch(markAlertAsReadThunk('a-1'));
  const readItem = store.getState().alerts.items.find((a) => a.id === 'a-1');
  assert.equal(readItem.isRead, true);
  assert.equal(readItem.isActive, true);
  assert.equal(store.getState().alerts.unreadCount, 1);
  assert.equal(store.getState().alerts.activeCount, 2);

  // Dismiss a-1: removed from active default list, activeCount decrements to 1, unreadCount stays 1 (since already read)
  await store.dispatch(dismissAlertThunk('a-1'));
  assert.equal(store.getState().alerts.items.length, 1);
  assert.equal(store.getState().alerts.items[0].id, 'a-2');
  assert.equal(store.getState().alerts.activeCount, 1);
  assert.equal(store.getState().alerts.unreadCount, 1);

  // Failed dismiss sets actionError without removing item
  apiClient.defaults.adapter = async () => {
    throw new Error('Dismiss failed');
  };
  await store.dispatch(dismissAlertThunk('a-2'));
  assert.equal(store.getState().alerts.actionError, 'Dismiss failed');
  assert.equal(store.getState().alerts.items.length, 1);

  store.dispatch(clearAlertActionError());
  assert.equal(store.getState().alerts.actionError, null);

  // Logout resets alert state cleanly (mock window.sessionStorage for authSlice logout)
  const prevWindow = globalThis.window;
  globalThis.window = { sessionStorage: { removeItem: () => {} } };
  try {
    store.dispatch(logout());
    assert.equal(store.getState().alerts.items.length, 0);
    assert.equal(store.getState().alerts.unreadCount, 0);
    assert.equal(store.getState().alerts.activeCount, 0);
  } finally {
    globalThis.window = prevWindow;
  }
});
