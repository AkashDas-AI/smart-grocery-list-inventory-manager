import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { createApp } from '../src/app.js';
import User from '../src/models/User.js';
import GroceryItem from '../src/models/GroceryItem.js';
import Inventory from '../src/models/Inventory.js';
import Transaction from '../src/models/Transaction.js';
import Notification, { ALERT_TYPES } from '../src/models/Notification.js';
import {
  getUtcTodayStart,
  evaluateInventoryAlerts,
  syncAlertsForInventoryItem,
  syncAlertsForUser,
  removeAlertsForInventoryItem,
} from '../src/services/alertService.js';

const TEST_JWT_SECRET = 'controlled-alert-test-jwt-secret-32b';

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

function httpJson(port, { method = 'GET', path, headers = {}, body = null }) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const reqHeaders = { ...headers };
    if (payload) {
      reqHeaders['Content-Type'] = 'application/json';
      reqHeaders['Content-Length'] = Buffer.byteLength(payload);
    }
    const req = http.request(
      { hostname: '127.0.0.1', port, path, method, headers: reqHeaders },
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
    if (payload) req.write(payload);
    req.end();
  });
}

/**
 * In-memory Notification collection stub supporting find, bulkWrite, and deleteMany
 * with unique (userId, inventoryId, type) enforcement.
 */
function createInMemoryNotificationStore() {
  const docs = [];

  const applyUpdate = (doc, update) => {
    if (update.$set) {
      Object.assign(doc, update.$set);
      doc.updatedAt = new Date();
    }
  };

  return {
    docs,
    async find(filter) {
      return docs.filter((d) => {
        if (filter.userId && String(d.userId) !== String(filter.userId)) return false;
        if (filter.inventoryId && String(d.inventoryId) !== String(filter.inventoryId)) return false;
        return true;
      });
    },
    async bulkWrite(ops) {
      for (const op of ops) {
        if (op.insertOne) {
          const doc = op.insertOne.document;
          const dup = docs.find(
            (d) =>
              String(d.userId) === String(doc.userId) &&
              String(d.inventoryId) === String(doc.inventoryId) &&
              d.type === doc.type
          );
          if (dup) {
            const err = new Error('Duplicate notification key');
            err.code = 11000;
            throw err;
          }
          docs.push({
            _id: makeObjectId(),
            ...doc,
            createdAt: new Date(),
            updatedAt: new Date(),
          });
        } else if (op.updateOne) {
          const { filter, update } = op.updateOne;
          const target = docs.find(
            (d) =>
              String(d._id) === String(filter._id) &&
              (!filter.userId || String(d.userId) === String(filter.userId))
          );
          if (target) applyUpdate(target, update);
        }
      }
      return { ok: 1 };
    },
    async deleteMany(filter) {
      let deletedCount = 0;
      for (let i = docs.length - 1; i >= 0; i -= 1) {
        const d = docs[i];
        const matchUser = !filter.userId || String(d.userId) === String(filter.userId);
        const matchInv = !filter.inventoryId || String(d.inventoryId) === String(filter.inventoryId);
        const matchIds =
          !filter._id?.$in ||
          filter._id.$in.some((id) => String(id) === String(d._id));
        if (matchUser && matchInv && matchIds) {
          docs.splice(i, 1);
          deletedCount += 1;
        }
      }
      return { deletedCount };
    },
  };
}

test('Notification schema validates fields and defines duplicate-prevention and query indexes', async () => {
  const userId = makeObjectId();
  const inventoryId = makeObjectId();
  const productId = makeObjectId();

  for (const type of ALERT_TYPES) {
    const doc = new Notification({
      userId,
      inventoryId,
      productId,
      type,
      title: `Alert ${type}`,
      message: `Test message for ${type}`,
    });
    await doc.validate();
    assert.equal(doc.isActive, true);
    assert.equal(doc.isRead, false);
    assert.equal(doc.isDismissed, false);
  }

  await assert.rejects(
    () =>
      new Notification({
        userId,
        inventoryId,
        productId,
        type: 'UNKNOWN_ALERT',
        title: 'Bad',
        message: 'Bad',
      }).validate(),
    { name: 'ValidationError' }
  );

  const indexes = Notification.schema.indexes();
  const hasUniqueTriple = indexes.some(
    ([fields, options]) =>
      fields.userId === 1 &&
      fields.inventoryId === 1 &&
      fields.type === 1 &&
      options?.unique === true
  );
  const hasUserFeedIdx = indexes.some(
    ([fields]) =>
      fields.userId === 1 &&
      fields.isActive === 1 &&
      fields.isDismissed === 1 &&
      fields.isRead === 1
  );
  const hasInvIdx = indexes.some(([fields]) => fields.inventoryId === 1);

  assert.equal(hasUniqueTriple, true);
  assert.equal(hasUserFeedIdx, true);
  assert.equal(hasInvIdx, true);
});

test('evaluateInventoryAlerts handles LOW_STOCK and UTC expiry boundaries accurately', () => {
  const refDate = new Date('2026-12-10T23:59:59.000Z');
  assert.equal(getUtcTodayStart(refDate).toISOString(), '2026-12-10T00:00:00.000Z');

  const baseInv = {
    _id: makeObjectId(),
    productId: { _id: makeObjectId(), name: 'Milk', unit: 'L' },
  };

  // LOW_STOCK: below, equal, above, and minimumStock = 0
  assert.equal(
    evaluateInventoryAlerts({ ...baseInv, quantity: 0.5, minimumStock: 1, expiryDate: null }, { referenceDate: refDate }).has('LOW_STOCK'),
    true
  );
  assert.equal(
    evaluateInventoryAlerts({ ...baseInv, quantity: 1, minimumStock: 1, expiryDate: null }, { referenceDate: refDate }).has('LOW_STOCK'),
    true
  );
  assert.equal(
    evaluateInventoryAlerts({ ...baseInv, quantity: 2, minimumStock: 1, expiryDate: null }, { referenceDate: refDate }).has('LOW_STOCK'),
    false
  );
  assert.equal(
    evaluateInventoryAlerts({ ...baseInv, quantity: 0, minimumStock: 0, expiryDate: null }, { referenceDate: refDate }).has('LOW_STOCK'),
    true
  );
  assert.equal(
    evaluateInventoryAlerts({ ...baseInv, quantity: 1, minimumStock: 0, expiryDate: null }, { referenceDate: refDate }).has('LOW_STOCK'),
    false
  );

  // EXPIRY: before today, today, +3 days, +4 days, null
  const expired = evaluateInventoryAlerts(
    { ...baseInv, quantity: 5, minimumStock: 1, expiryDate: new Date('2026-12-09T00:00:00.000Z') },
    { referenceDate: refDate }
  );
  assert.equal(expired.has('EXPIRED'), true);
  assert.equal(expired.has('EXPIRING_SOON'), false);

  const todayExp = evaluateInventoryAlerts(
    { ...baseInv, quantity: 5, minimumStock: 1, expiryDate: new Date('2026-12-10T00:00:00.000Z') },
    { referenceDate: refDate }
  );
  assert.equal(todayExp.has('EXPIRING_SOON'), true);
  assert.equal(todayExp.has('EXPIRED'), false);

  const plus3Exp = evaluateInventoryAlerts(
    { ...baseInv, quantity: 5, minimumStock: 1, expiryDate: new Date('2026-12-13T00:00:00.000Z') },
    { referenceDate: refDate }
  );
  assert.equal(plus3Exp.has('EXPIRING_SOON'), true);

  const plus4Exp = evaluateInventoryAlerts(
    { ...baseInv, quantity: 5, minimumStock: 1, expiryDate: new Date('2026-12-14T00:00:00.000Z') },
    { referenceDate: refDate }
  );
  assert.equal(plus4Exp.has('EXPIRING_SOON'), false);
  assert.equal(plus4Exp.has('EXPIRED'), false);

  const nullExp = evaluateInventoryAlerts(
    { ...baseInv, quantity: 5, minimumStock: 1, expiryDate: null },
    { referenceDate: refDate }
  );
  assert.equal(nullExp.size, 0);
});

test('alertService prevents duplicates, preserves dismissed state, resolves/reopens, and cleans up orphans', async () => {
  const store = createInMemoryNotificationStore();
  const userA = makeObjectId();
  const userB = makeObjectId();
  const invId = makeObjectId();
  const prodId = makeObjectId();
  const refDate = new Date('2026-12-10T12:00:00.000Z');

  const inv = {
    _id: invId,
    userId: userA,
    productId: { _id: prodId, name: 'Spinach', unit: 'g' },
    quantity: 50,
    minimumStock: 100,
    expiryDate: new Date('2026-12-11T00:00:00.000Z'),
  };

  // 1. Initial sync creates LOW_STOCK and EXPIRING_SOON
  await syncAlertsForInventoryItem(inv, { userId: userA, referenceDate: refDate, NotificationModel: store });
  assert.equal(store.docs.length, 2);
  assert.equal(store.docs.every((d) => d.isActive && !d.isDismissed), true);

  // 2. Repeated sync does NOT create duplicates
  await syncAlertsForInventoryItem(inv, { userId: userA, referenceDate: refDate, NotificationModel: store });
  assert.equal(store.docs.length, 2);

  // 3. Dismissed LOW_STOCK stays dismissed and creates no duplicate on re-sync
  const lowStockDoc = store.docs.find((d) => d.type === 'LOW_STOCK');
  lowStockDoc.isDismissed = true;
  await syncAlertsForInventoryItem(inv, { userId: userA, referenceDate: refDate, NotificationModel: store });
  assert.equal(store.docs.length, 2);
  assert.equal(lowStockDoc.isDismissed, true);

  // 4. Condition resolves (restocked above minStock) -> marks inactive
  inv.quantity = 300;
  await syncAlertsForInventoryItem(inv, { userId: userA, referenceDate: refDate, NotificationModel: store });
  assert.equal(lowStockDoc.isActive, false);
  assert.ok(lowStockDoc.resolvedAt instanceof Date);

  // 5. Condition becomes active again -> reopens same doc cleanly without duplicate
  inv.quantity = 20;
  await syncAlertsForInventoryItem(inv, { userId: userA, referenceDate: refDate, NotificationModel: store });
  assert.equal(store.docs.length, 2);
  assert.equal(lowStockDoc.isActive, true);
  assert.equal(lowStockDoc.isRead, false);
  assert.equal(lowStockDoc.isDismissed, false);
  assert.equal(lowStockDoc.resolvedAt, null);

  // 6. Ownership isolation & orphan cleanup on syncAlertsForUser
  const userBNotif = {
    _id: makeObjectId(),
    userId: userB,
    inventoryId: makeObjectId(),
    productId: prodId,
    type: 'LOW_STOCK',
    title: 'User B Alert',
    message: 'Owned by B',
    isActive: true,
    isRead: false,
    isDismissed: false,
  };
  store.docs.push(userBNotif);

  const FakeInventoryModel = {
    find: () => ({
      populate: async () => [], // User A has no remaining inventory -> User A's 2 docs are orphans!
    }),
  };
  const userSync = await syncAlertsForUser(userA, {
    referenceDate: refDate,
    InventoryModel: FakeInventoryModel,
    NotificationModel: store,
  });
  assert.equal(userSync.orphansRemoved, 2);
  assert.equal(store.docs.length, 1);
  assert.equal(String(store.docs[0].userId), String(userB));

  // 7. removeAlertsForInventoryItem scopes by userId & inventoryId
  await removeAlertsForInventoryItem({
    userId: userB,
    inventoryId: userBNotif.inventoryId,
    NotificationModel: store,
  });
  assert.equal(store.docs.length, 0);
});

test('inventoryController integrates post-commit alert sync and isolates notification failures', async () => {
  const prevJwtSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = TEST_JWT_SECRET;

  const userId = makeObjectId();
  const invId = makeObjectId();
  const prodId = makeObjectId();
  const token = makeAuthToken(userId);

  const origUserFindById = User.findById;
  const origGroceryFindById = GroceryItem.findById;
  const origInvCreate = Inventory.create;
  const origInvUpdate = Inventory.findOneAndUpdate;
  const origInvDelete = Inventory.findOneAndDelete;
  const origInvFindOne = Inventory.findOne;
  const origStartSession = mongoose.startSession;
  const origTxCreate = Transaction.create;
  const origNotifFind = Notification.find;
  const origNotifBulkWrite = Notification.bulkWrite;
  const origNotifDeleteMany = Notification.deleteMany;

  let alertSyncCalls = 0;
  let alertDeleteCalls = 0;
  let simulateNotifFailure = false;
  let currentQty = 1;

  User.findById = async () => ({ _id: userId, name: 'Test', email: 't@test.com' });
  GroceryItem.findById = () => ({ select: async () => ({ _id: prodId }) });

  const makeInvDoc = (qty) => ({
    _id: invId,
    userId,
    productId: {
      _id: prodId,
      name: 'Greek Yogurt',
      genericName: 'Yogurt',
      category: 'Dairy',
      unit: 'g',
      averageShelfLifeDays: 10,
      barcode: null,
    },
    quantity: qty,
    minimumStock: 2,
    storageLocation: 'Fridge',
    purchasePrice: 4,
    expiryDate: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    async save() {
      currentQty = this.quantity;
      return this;
    },
    async populate() {
      return this;
    },
  });

  Inventory.create = async (p) => makeInvDoc(p.quantity);
  Inventory.findOneAndUpdate = (_f, u) => ({
    populate: async () => makeInvDoc(u.$set.quantity ?? currentQty),
  });
  Inventory.findOneAndDelete = async () => ({ _id: invId });
  Inventory.findOne = () => ({
    session: async () => makeInvDoc(currentQty),
  });
  mongoose.startSession = async () => ({
    async withTransaction(fn) {
      await fn();
    },
    async endSession() {},
  });
  Transaction.create = async (docs) =>
    docs.map((d) => ({ _id: makeObjectId(), ...d, createdAt: new Date(), updatedAt: new Date() }));

  Notification.find = async () => {
    alertSyncCalls += 1;
    if (simulateNotifFailure) {
      throw new Error('Simulated notification DB failure');
    }
    return [];
  };
  Notification.bulkWrite = async () => ({ ok: 1 });
  Notification.deleteMany = async () => {
    alertDeleteCalls += 1;
    return { deletedCount: 1 };
  };

  const { server, port } = await startTestServer();

  try {
    // 1. Create triggers post-commit alert sync
    const cRes = await httpJson(port, {
      method: 'POST',
      path: '/api/v1/inventory',
      headers: { Authorization: `Bearer ${token}` },
      body: { productId: prodId.toString(), quantity: 1, minimumStock: 2, storageLocation: 'Fridge' },
    });
    assert.equal(cRes.status, 201);
    assert.equal(alertSyncCalls, 1);

    // 2. Update triggers post-commit alert sync
    const uRes = await httpJson(port, {
      method: 'PATCH',
      path: `/api/v1/inventory/${invId}`,
      headers: { Authorization: `Bearer ${token}` },
      body: { quantity: 1 },
    });
    assert.equal(uRes.status, 200);
    assert.equal(alertSyncCalls, 2);

    // 3. Transaction succeeds & preserves committed quantity even if notification sync fails
    simulateNotifFailure = true;
    const txRes = await httpJson(port, {
      method: 'POST',
      path: `/api/v1/inventory/${invId}/transactions`,
      headers: { Authorization: `Bearer ${token}` },
      body: { type: 'ADD', quantity: 4 },
    });
    assert.equal(txRes.status, 201);
    assert.equal(txRes.json.data.inventory.quantity, 5);
    assert.equal(currentQty, 5);
    assert.equal(alertSyncCalls, 3);
    simulateNotifFailure = false;

    // 4. Delete triggers notification cleanup
    const dRes = await httpJson(port, {
      method: 'DELETE',
      path: `/api/v1/inventory/${invId}`,
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(dRes.status, 200);
    assert.equal(alertDeleteCalls, 1);
  } finally {
    server.close();
    User.findById = origUserFindById;
    GroceryItem.findById = origGroceryFindById;
    Inventory.create = origInvCreate;
    Inventory.findOneAndUpdate = origInvUpdate;
    Inventory.findOneAndDelete = origInvDelete;
    Inventory.findOne = origInvFindOne;
    mongoose.startSession = origStartSession;
    Transaction.create = origTxCreate;
    Notification.find = origNotifFind;
    Notification.bulkWrite = origNotifBulkWrite;
    Notification.deleteMany = origNotifDeleteMany;
    if (prevJwtSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = prevJwtSecret;
  }
});
