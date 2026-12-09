import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { createApp } from '../src/app.js';
import User from '../src/models/User.js';
import Inventory from '../src/models/Inventory.js';
import Transaction, { TRANSACTION_TYPES } from '../src/models/Transaction.js';
import Notification from '../src/models/Notification.js';

const TEST_JWT_SECRET = 'controlled-tx-test-jwt-secret-key-32b';

function makeObjectId() {
  return new mongoose.Types.ObjectId();
}

function makeAuthToken(userId) {
  return jwt.sign({ sub: userId.toString() }, TEST_JWT_SECRET, {
    expiresIn: '1h',
  });
}

async function assertValidationError(doc, fieldName) {
  await assert.rejects(
    () => doc.validate(),
    (err) => {
      assert.equal(err?.name, 'ValidationError');
      assert.ok(err?.errors?.[fieldName], `Expected error on ${fieldName}`);
      return true;
    }
  );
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
      resolve({
        server,
        port: server.address().port,
      });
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
      {
        hostname: '127.0.0.1',
        port,
        path,
        method,
        headers: reqHeaders,
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => {
          raw += chunk;
        });
        res.on('end', () => {
          let json = null;
          try {
            json = raw ? JSON.parse(raw) : null;
          } catch {
            json = null;
          }
          resolve({ status: res.statusCode, json });
        });
      }
    );

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

test('Transaction model validates types, positive quantityChange, non-negative quantities, and indexes', async () => {
  const userId = makeObjectId();
  const inventoryId = makeObjectId();
  const productId = makeObjectId();

  for (const type of TRANSACTION_TYPES) {
    const tx = new Transaction({
      userId,
      inventoryId,
      productId,
      type,
      quantityChange: 2,
      previousQuantity: 5,
      newQuantity: 7,
      note: 'Restocked weekly groceries',
    });
    await tx.validate();
  }

  await assertValidationError(
    new Transaction({
      userId,
      inventoryId,
      productId,
      type: 'TRANSFER',
      quantityChange: 1,
      previousQuantity: 2,
      newQuantity: 3,
    }),
    'type'
  );

  await assertValidationError(
    new Transaction({
      userId,
      inventoryId,
      productId,
      type: 'ADD',
      quantityChange: 0,
      previousQuantity: 2,
      newQuantity: 2,
    }),
    'quantityChange'
  );

  await assertValidationError(
    new Transaction({
      userId,
      inventoryId,
      productId,
      type: 'CONSUME',
      quantityChange: 2,
      previousQuantity: 1,
      newQuantity: -1,
    }),
    'newQuantity'
  );

  const indexes = Transaction.schema.indexes();
  const hasUserCreatedIdx = indexes.some(
    ([fields]) => fields.userId === 1 && fields.createdAt === -1
  );
  const hasInvCreatedIdx = indexes.some(
    ([fields]) => fields.inventoryId === 1 && fields.createdAt === -1
  );
  assert.equal(hasUserCreatedIdx, true);
  assert.equal(hasInvCreatedIdx, true);
});

test('Inventory transaction endpoint handles all operations, validation, ownership, and atomic rollback', async () => {
  const prevJwtSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = TEST_JWT_SECRET;

  const userAId = makeObjectId();
  const userBId = makeObjectId();
  const invId = makeObjectId();
  const missingInvId = makeObjectId();
  const prodId = makeObjectId();

  const tokenA = makeAuthToken(userAId);
  const tokenB = makeAuthToken(userBId);

  // In-memory committed state + staged transaction state to verify true atomic rollback
  let committedQty = 2;
  const committedTransactions = [];
  let failSave = false;
  let failTxCreate = false;
  let simulateStandaloneMongo = false;
  let lastSessionEnded = false;

  const origUserFindById = User.findById;
  const origStartSession = mongoose.startSession;
  const origInvFindOne = Inventory.findOne;
  const origTxCreate = Transaction.create;
  const origTxFind = Transaction.find;
  const origTxCount = Transaction.countDocuments;
  const origNotifFind = Notification.find;
  const origNotifBulkWrite = Notification.bulkWrite;
  Notification.find = async () => [];
  Notification.bulkWrite = async () => ({ ok: 1 });

  User.findById = async (id) => {
    const s = String(id);
    if (s === userAId.toString()) return { _id: userAId, name: 'A', email: 'a@test.com' };
    if (s === userBId.toString()) return { _id: userBId, name: 'B', email: 'b@test.com' };
    return null;
  };

  mongoose.startSession = async () => {
    lastSessionEnded = false;
    return {
      async withTransaction(fn) {
        if (simulateStandaloneMongo) {
          const err = new Error(
            'Transaction numbers are only allowed on a replica set member or mongos'
          );
          err.code = 20;
          throw err;
        }
        // Snapshot committed state before transaction executes
        const snapshotQty = committedQty;
        const snapshotTxLen = committedTransactions.length;
        try {
          await fn();
        } catch (err) {
          // Roll back uncommitted mutations on abort
          committedQty = snapshotQty;
          committedTransactions.length = snapshotTxLen;
          throw err;
        }
      },
      async endSession() {
        lastSessionEnded = true;
      },
    };
  };

  Inventory.findOne = (filter) => {
    const buildQueryResult = () => {
      if (
        String(filter._id) === invId.toString() &&
        String(filter.userId) === userAId.toString()
      ) {
        const doc = {
          _id: invId,
          userId: userAId,
          productId: prodId,
          quantity: committedQty,
          minimumStock: 1,
          storageLocation: 'Fridge',
          purchasePrice: 4.5,
          expiryDate: new Date('2026-12-20T00:00:00.000Z'),
          createdAt: new Date('2026-12-09T00:00:00.000Z'),
          updatedAt: new Date('2026-12-09T00:00:00.000Z'),
          async save() {
            if (failSave) {
              throw new Error('Simulated inventory save failure');
            }
            committedQty = this.quantity;
            this.updatedAt = new Date();
            return this;
          },
          async populate() {
            this.productId = {
              _id: prodId,
              name: 'Whole Milk',
              genericName: 'Milk',
              category: 'Dairy',
              unit: 'L',
              averageShelfLifeDays: 7,
              barcode: null,
            };
            return this;
          },
        };
        return doc;
      }
      return null;
    };

    const result = buildQueryResult();
    return {
      session: async () => result,
      select: async () => (result ? { _id: result._id } : null),
    };
  };

  Transaction.create = async (docs) => {
    if (failTxCreate) {
      throw new Error('Simulated transaction write failure');
    }
    const created = docs.map((d) => ({
      _id: makeObjectId(),
      ...d,
      createdAt: new Date('2026-12-09T01:00:00.000Z'),
      updatedAt: new Date('2026-12-09T01:00:00.000Z'),
    }));
    committedTransactions.push(...created);
    return created;
  };

  Transaction.find = () => ({
    sort: () => ({
      skip: () => ({
        limit: async () => [...committedTransactions].reverse(),
      }),
    }),
  });

  Transaction.countDocuments = async () => committedTransactions.length;

  const { server, port } = await startTestServer();

  try {
    // 1. ADD: 2 -> 5
    const addRes = await httpJson(port, {
      method: 'POST',
      path: `/api/v1/inventory/${invId}/transactions`,
      headers: { Authorization: `Bearer ${tokenA}` },
      body: { type: 'ADD', quantity: 3, note: 'Initial stock' },
    });
    assert.equal(addRes.status, 201);
    assert.equal(addRes.json.data.inventory.quantity, 5);
    assert.equal(addRes.json.data.transaction.previousQuantity, 2);
    assert.equal(addRes.json.data.transaction.newQuantity, 5);
    assert.equal(addRes.json.data.transaction.quantityChange, 3);
    assert.equal(addRes.json.data.transaction.type, 'ADD');
    assert.equal(lastSessionEnded, true);

    // 2. RESTOCK: 5 -> 9
    const restockRes = await httpJson(port, {
      method: 'POST',
      path: `/api/v1/inventory/${invId}/transactions`,
      headers: { Authorization: `Bearer ${tokenA}` },
      body: { type: 'RESTOCK', quantity: 4 },
    });
    assert.equal(restockRes.status, 201);
    assert.equal(restockRes.json.data.inventory.quantity, 9);
    assert.equal(restockRes.json.data.transaction.type, 'RESTOCK');

    // 3. CONSUME: 9 -> 7
    const consumeRes = await httpJson(port, {
      method: 'POST',
      path: `/api/v1/inventory/${invId}/transactions`,
      headers: { Authorization: `Bearer ${tokenA}` },
      body: { type: 'CONSUME', quantity: 2 },
    });
    assert.equal(consumeRes.status, 201);
    assert.equal(consumeRes.json.data.inventory.quantity, 7);

    // 4. ADJUST increase (7 -> 10) and decrease (10 -> 4)
    const adjIncRes = await httpJson(port, {
      method: 'POST',
      path: `/api/v1/inventory/${invId}/transactions`,
      headers: { Authorization: `Bearer ${tokenA}` },
      body: { type: 'ADJUST', targetQuantity: 10, note: 'Recount' },
    });
    assert.equal(adjIncRes.status, 201);
    assert.equal(adjIncRes.json.data.transaction.previousQuantity, 7);
    assert.equal(adjIncRes.json.data.transaction.newQuantity, 10);
    assert.equal(adjIncRes.json.data.transaction.quantityChange, 3);

    const adjDecRes = await httpJson(port, {
      method: 'POST',
      path: `/api/v1/inventory/${invId}/transactions`,
      headers: { Authorization: `Bearer ${tokenA}` },
      body: { type: 'ADJUST', targetQuantity: 4 },
    });
    assert.equal(adjDecRes.status, 201);
    assert.equal(adjDecRes.json.data.transaction.quantityChange, 6);

    // 5. EXPIRED_REMOVAL: 4 -> 1
    const expRes = await httpJson(port, {
      method: 'POST',
      path: `/api/v1/inventory/${invId}/transactions`,
      headers: { Authorization: `Bearer ${tokenA}` },
      body: { type: 'EXPIRED_REMOVAL', quantity: 3 },
    });
    assert.equal(expRes.status, 201);
    assert.equal(expRes.json.data.inventory.quantity, 1);

    // 6. Insufficient stock -> 400
    const insuffRes = await httpJson(port, {
      method: 'POST',
      path: `/api/v1/inventory/${invId}/transactions`,
      headers: { Authorization: `Bearer ${tokenA}` },
      body: { type: 'CONSUME', quantity: 5 },
    });
    assert.equal(insuffRes.status, 400);
    assert.equal(committedQty, 1);

    // 7. Zero / negative / invalid type / invalid targetQuantity / unexpected fields / bad ID -> 400
    for (const badBody of [
      { type: 'ADD', quantity: 0 },
      { type: 'ADD', quantity: -2 },
      { type: 'INVALID_OP', quantity: 1 },
      { type: 'ADJUST', targetQuantity: -1 },
      { type: 'ADJUST', targetQuantity: 1 }, // no-op equal to current quantity
      { type: 'ADJUST', quantity: 5 }, // wrong field for ADJUST
      { type: 'ADD', quantity: 1, userId: userBId.toString() }, // unexpected field
    ]) {
      const r = await httpJson(port, {
        method: 'POST',
        path: `/api/v1/inventory/${invId}/transactions`,
        headers: { Authorization: `Bearer ${tokenA}` },
        body: badBody,
      });
      assert.equal(r.status, 400);
    }

    const badIdRes = await httpJson(port, {
      method: 'POST',
      path: '/api/v1/inventory/bad-id/transactions',
      headers: { Authorization: `Bearer ${tokenA}` },
      body: { type: 'ADD', quantity: 1 },
    });
    assert.equal(badIdRes.status, 400);

    // 8. Missing inventory & cross-user isolation -> 404
    const missingRes = await httpJson(port, {
      method: 'POST',
      path: `/api/v1/inventory/${missingInvId}/transactions`,
      headers: { Authorization: `Bearer ${tokenA}` },
      body: { type: 'ADD', quantity: 1 },
    });
    assert.equal(missingRes.status, 404);

    const crossUserRes = await httpJson(port, {
      method: 'POST',
      path: `/api/v1/inventory/${invId}/transactions`,
      headers: { Authorization: `Bearer ${tokenB}` },
      body: { type: 'ADD', quantity: 1 },
    });
    assert.equal(crossUserRes.status, 404);

    // 9. Rollback when Transaction.create fails
    const txCountBefore = committedTransactions.length;
    failTxCreate = true;
    const txFailRes = await httpJson(port, {
      method: 'POST',
      path: `/api/v1/inventory/${invId}/transactions`,
      headers: { Authorization: `Bearer ${tokenA}` },
      body: { type: 'ADD', quantity: 10 },
    });
    assert.equal(txFailRes.status, 500);
    assert.equal(committedQty, 1); // rolled back!
    assert.equal(committedTransactions.length, txCountBefore);
    assert.equal(lastSessionEnded, true);
    failTxCreate = false;

    // 10. Rollback when inventory.save fails
    failSave = true;
    const saveFailRes = await httpJson(port, {
      method: 'POST',
      path: `/api/v1/inventory/${invId}/transactions`,
      headers: { Authorization: `Bearer ${tokenA}` },
      body: { type: 'ADD', quantity: 10 },
    });
    assert.equal(saveFailRes.status, 500);
    assert.equal(committedQty, 1);
    assert.equal(committedTransactions.length, txCountBefore);
    assert.equal(lastSessionEnded, true);
    failSave = false;

    // 11. Standalone MongoDB without replica set -> 503 (never falls back to non-atomic write)
    simulateStandaloneMongo = true;
    const standaloneRes = await httpJson(port, {
      method: 'POST',
      path: `/api/v1/inventory/${invId}/transactions`,
      headers: { Authorization: `Bearer ${tokenA}` },
      body: { type: 'ADD', quantity: 2 },
    });
    assert.equal(standaloneRes.status, 503);
    assert.equal(committedQty, 1);
    assert.equal(lastSessionEnded, true);
    simulateStandaloneMongo = false;

    // 12. GET /:id/transactions returns committed history & enforces ownership
    const histRes = await httpJson(port, {
      path: `/api/v1/inventory/${invId}/transactions`,
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.equal(histRes.status, 200);
    assert.equal(histRes.json.data.transactions.length, 6);

    const histCrossRes = await httpJson(port, {
      path: `/api/v1/inventory/${invId}/transactions`,
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    assert.equal(histCrossRes.status, 404);
  } finally {
    server.close();
    User.findById = origUserFindById;
    mongoose.startSession = origStartSession;
    Inventory.findOne = origInvFindOne;
    Transaction.create = origTxCreate;
    Transaction.find = origTxFind;
    Transaction.countDocuments = origTxCount;
    Notification.find = origNotifFind;
    Notification.bulkWrite = origNotifBulkWrite;
    if (prevJwtSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = prevJwtSecret;
    }
  }
});
