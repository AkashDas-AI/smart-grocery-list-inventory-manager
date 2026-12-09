import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { createApp } from '../src/app.js';
import User from '../src/models/User.js';
import Notification from '../src/models/Notification.js';
import { syncAlertsForInventoryItem } from '../src/services/alertService.js';

const TEST_JWT_SECRET = 'controlled-alert-api-test-secret-32b';

function makeObjectId() {
  return new mongoose.Types.ObjectId();
}

function makeAuthToken(userId) {
  return jwt.sign({ sub: userId.toString() }, TEST_JWT_SECRET, {
    expiresIn: '1h',
  });
}

function startTestServer() {
  const app = createApp({
    nodeEnv: 'test',
    port: 0,
    clientUrl: 'http://localhost:5173',
    mongoUri: '',
  });
  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });
}

function httpJson(port, { method = 'GET', path, headers = {} }) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      { hostname: '127.0.0.1', port, path, method, headers },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => {
          raw += chunk;
        });
        res.on('end', () => {
          resolve({ status: res.statusCode, json: raw ? JSON.parse(raw) : null });
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

test('Alert API enforces auth, validation, pagination, unread counts, ownership isolation, and read/dismiss lifecycle', async () => {
  const prevJwtSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = TEST_JWT_SECRET;

  const userA = makeObjectId();
  const userB = makeObjectId();
  const invA1 = makeObjectId();
  const invA2 = makeObjectId();
  const invB1 = makeObjectId();
  const prodId = makeObjectId();
  const missingId = makeObjectId();

  const tokenA = makeAuthToken(userA);
  const tokenB = makeAuthToken(userB);

  const notifA1Id = makeObjectId();
  const notifA2Id = makeObjectId();
  const notifB1Id = makeObjectId();

  const docs = [
    {
      _id: notifA1Id,
      userId: userA,
      inventoryId: invA1,
      productId: prodId,
      type: 'LOW_STOCK',
      title: 'Low stock: Milk',
      message: 'Milk is at 1 L (minimum threshold: 2 L).',
      isActive: true,
      isRead: false,
      isDismissed: false,
      resolvedAt: null,
      createdAt: new Date('2026-12-09T10:00:00.000Z'),
      updatedAt: new Date('2026-12-09T10:00:00.000Z'),
    },
    {
      _id: notifA2Id,
      userId: userA,
      inventoryId: invA2,
      productId: prodId,
      type: 'EXPIRING_SOON',
      title: 'Expiring soon: Spinach',
      message: 'Spinach expires in 1 day.',
      isActive: true,
      isRead: false,
      isDismissed: false,
      resolvedAt: null,
      createdAt: new Date('2026-12-09T09:00:00.000Z'),
      updatedAt: new Date('2026-12-09T09:00:00.000Z'),
    },
    {
      _id: notifB1Id,
      userId: userB,
      inventoryId: invB1,
      productId: prodId,
      type: 'EXPIRED',
      title: 'Expired: Yogurt',
      message: 'Yogurt expired yesterday.',
      isActive: true,
      isRead: false,
      isDismissed: false,
      resolvedAt: null,
      createdAt: new Date('2026-12-09T08:00:00.000Z'),
      updatedAt: new Date('2026-12-09T08:00:00.000Z'),
    },
  ];

  const origUserFindById = User.findById;
  const origNotifFind = Notification.find;
  const origNotifCount = Notification.countDocuments;
  const origNotifUpdate = Notification.findOneAndUpdate;
  const origNotifBulkWrite = Notification.bulkWrite;

  const matchesFilter = (doc, filter) => {
    if (filter.userId && String(doc.userId) !== String(filter.userId)) return false;
    if (filter.inventoryId && String(doc.inventoryId) !== String(filter.inventoryId)) return false;
    if (filter._id && String(doc._id) !== String(filter._id)) return false;
    if (filter.type && doc.type !== filter.type) return false;
    if (filter.isActive !== undefined && doc.isActive !== filter.isActive) return false;
    if (filter.isDismissed !== undefined && doc.isDismissed !== filter.isDismissed) return false;
    if (filter.isRead !== undefined && doc.isRead !== filter.isRead) return false;
    return true;
  };

  const withPopulatedRefs = (doc) => ({
    ...doc,
    productId: { _id: doc.productId, name: 'Milk', category: 'Dairy', unit: 'L' },
    inventoryId: {
      _id: doc.inventoryId,
      quantity: 1,
      minimumStock: 2,
      storageLocation: 'Fridge',
      expiryDate: new Date('2026-12-10T00:00:00.000Z'),
    },
  });

  User.findById = async (id) => {
    const s = String(id);
    if (s === userA.toString()) return { _id: userA, name: 'A', email: 'a@test.com' };
    if (s === userB.toString()) return { _id: userB, name: 'B', email: 'b@test.com' };
    return null;
  };

  Notification.find = (filter) => {
    const matched = docs.filter((d) => matchesFilter(d, filter));
    // Support both awaited array (alertService) and Mongoose chain (alertController)
    const chain = {
      _skip: 0,
      _limit: matched.length,
      populate() {
        return chain;
      },
      sort() {
        return chain;
      },
      skip(n) {
        chain._skip = n;
        return chain;
      },
      limit(n) {
        chain._limit = n;
        return Promise.resolve(
          matched.slice(chain._skip, chain._skip + chain._limit).map(withPopulatedRefs)
        );
      },
      then(resolve, reject) {
        return Promise.resolve(matched).then(resolve, reject);
      },
    };
    return chain;
  };

  Notification.countDocuments = async (filter) =>
    docs.filter((d) => matchesFilter(d, filter)).length;

  Notification.findOneAndUpdate = (filter, update) => {
    const target = docs.find((d) => matchesFilter(d, filter));
    if (target && update.$set) {
      Object.assign(target, update.$set);
      target.updatedAt = new Date();
    }
    const result = target ? withPopulatedRefs(target) : null;
    const chain = {
      populate() {
        return chain;
      },
      then(resolve, reject) {
        return Promise.resolve(result).then(resolve, reject);
      },
    };
    return chain;
  };

  Notification.bulkWrite = async (ops) => {
    for (const op of ops) {
      if (op.updateOne) {
        const target = docs.find(
          (d) =>
            String(d._id) === String(op.updateOne.filter._id) &&
            String(d.userId) === String(op.updateOne.filter.userId)
        );
        if (target && op.updateOne.update.$set) {
          Object.assign(target, op.updateOne.update.$set);
        }
      }
    }
    return { ok: 1 };
  };

  const { server, port } = await startTestServer();

  try {
    // 1. Unauthenticated access -> 401
    for (const req of [
      { path: '/api/v1/alerts' },
      { path: '/api/v1/alerts/unread-count' },
      { method: 'PATCH', path: `/api/v1/alerts/${notifA1Id}/read` },
      { method: 'PATCH', path: `/api/v1/alerts/${notifA1Id}/dismiss` },
    ]) {
      const r = await httpJson(port, req);
      assert.equal(r.status, 401);
    }

    // 2. Validation rejections -> 400
    for (const badPath of [
      '/api/v1/alerts?page=0',
      '/api/v1/alerts?limit=500',
      '/api/v1/alerts?type=UNKNOWN',
      '/api/v1/alerts?isRead=maybe',
      `/api/v1/alerts?userId=${userB}`,
      '/api/v1/alerts/bad-id/read',
      '/api/v1/alerts/bad-id/dismiss',
    ]) {
      const method = badPath.includes('/read') || badPath.includes('/dismiss') ? 'PATCH' : 'GET';
      const r = await httpJson(port, {
        method,
        path: badPath,
        headers: { Authorization: `Bearer ${tokenA}` },
      });
      assert.equal(r.status, 400, `Expected 400 for ${badPath}`);
    }

    // 3. List with pagination & type filter scoped to User A
    const listP1 = await httpJson(port, {
      path: '/api/v1/alerts?page=1&limit=1',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.equal(listP1.status, 200);
    assert.equal(listP1.json.data.alerts.length, 1);
    assert.equal(listP1.json.data.pagination.totalItems, 2);
    assert.equal(listP1.json.data.pagination.hasNextPage, true);
    assert.equal(listP1.json.data.alerts[0].userId, userA.toString());

    const listFiltered = await httpJson(port, {
      path: '/api/v1/alerts?type=EXPIRING_SOON',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.equal(listFiltered.status, 200);
    assert.equal(listFiltered.json.data.alerts.length, 1);
    assert.equal(listFiltered.json.data.alerts[0].type, 'EXPIRING_SOON');

    // 4. Unread count -> 2 unread, 2 active for User A
    const countA = await httpJson(port, {
      path: '/api/v1/alerts/unread-count',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.equal(countA.status, 200);
    assert.equal(countA.json.data.unreadCount, 2);
    assert.equal(countA.json.data.activeCount, 2);

    // 5. Ownership isolation: User B cannot read or dismiss User A's notification -> 404
    const crossRead = await httpJson(port, {
      method: 'PATCH',
      path: `/api/v1/alerts/${notifA1Id}/read`,
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    assert.equal(crossRead.status, 404);

    const crossDismiss = await httpJson(port, {
      method: 'PATCH',
      path: `/api/v1/alerts/${notifA1Id}/dismiss`,
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    assert.equal(crossDismiss.status, 404);

    // Missing notification -> 404
    const missingRead = await httpJson(port, {
      method: 'PATCH',
      path: `/api/v1/alerts/${missingId}/read`,
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.equal(missingRead.status, 404);

    // 6. Mark as read: isRead=true, isActive remains true, unreadCount decrements to 1
    const readRes = await httpJson(port, {
      method: 'PATCH',
      path: `/api/v1/alerts/${notifA1Id}/read`,
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.equal(readRes.status, 200);
    assert.equal(readRes.json.data.alert.isRead, true);
    assert.equal(readRes.json.data.alert.isActive, true);
    assert.equal(readRes.json.data.alert.isDismissed, false);

    const countAfterRead = await httpJson(port, {
      path: '/api/v1/alerts/unread-count',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.equal(countAfterRead.json.data.unreadCount, 1);
    assert.equal(countAfterRead.json.data.activeCount, 2);

    // 7. Dismiss: isDismissed=true, isRead=true, isActive=true, doc not deleted
    const dismissRes = await httpJson(port, {
      method: 'PATCH',
      path: `/api/v1/alerts/${notifA1Id}/dismiss`,
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.equal(dismissRes.status, 200);
    assert.equal(dismissRes.json.data.alert.isDismissed, true);
    assert.equal(dismissRes.json.data.alert.isActive, true);
    assert.equal(docs.length, 3);

    const listDefaultAfterDismiss = await httpJson(port, {
      path: '/api/v1/alerts',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.equal(listDefaultAfterDismiss.json.data.alerts.length, 1);

    const listDismissed = await httpJson(port, {
      path: '/api/v1/alerts?isDismissed=true',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.equal(listDismissed.json.data.alerts.length, 1);
    assert.equal(listDismissed.json.data.alerts[0].id, notifA1Id.toString());

    // 8. Re-syncing active condition preserves isDismissed, resolving clears it, reactivating reopens
    const invObj = {
      _id: invA1,
      userId: userA,
      productId: { _id: prodId, name: 'Milk', unit: 'L' },
      quantity: 1,
      minimumStock: 2,
      expiryDate: null,
    };
    await syncAlertsForInventoryItem(invObj, { userId: userA });
    assert.equal(docs[0].isDismissed, true);

    invObj.quantity = 5; // resolve
    await syncAlertsForInventoryItem(invObj, { userId: userA });
    assert.equal(docs[0].isActive, false);
    assert.equal(docs[0].isDismissed, false);

    invObj.quantity = 1; // reactivate
    await syncAlertsForInventoryItem(invObj, { userId: userA });
    assert.equal(docs[0].isActive, true);
    assert.equal(docs[0].isRead, false);
    assert.equal(docs[0].isDismissed, false);
  } finally {
    server.close();
    User.findById = origUserFindById;
    Notification.find = origNotifFind;
    Notification.countDocuments = origNotifCount;
    Notification.findOneAndUpdate = origNotifUpdate;
    Notification.bulkWrite = origNotifBulkWrite;
    if (prevJwtSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = prevJwtSecret;
  }
});
