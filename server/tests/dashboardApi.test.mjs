import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { createApp } from '../src/app.js';
import User from '../src/models/User.js';
import Inventory from '../src/models/Inventory.js';
import Transaction from '../src/models/Transaction.js';
import {
  buildDashboardInventoryPipeline,
  getUserDashboardSummary,
} from '../src/services/dashboardService.js';

const TEST_JWT_SECRET = 'controlled-dashboard-test-secret-32b';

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

test('getUserDashboardSummary computes accurate counts, distributions, expiring/low-stock lists, activity, and empty states', async () => {
  const userA = makeObjectId();
  const userB = makeObjectId();
  const referenceDate = new Date('2026-12-10T12:00:00.000Z');

  const prodProduce = { _id: makeObjectId(), name: 'Spinach', category: 'Produce', unit: 'g' };
  const prodDairy = { _id: makeObjectId(), name: 'Whole Milk', category: 'Dairy', unit: 'L' };
  const prodPantry = { _id: makeObjectId(), name: 'Rolled Oats', category: 'Pantry', unit: 'g' };

  const userAInventories = [
    // 1. Expiring +1 day, normal stock, Fridge
    {
      _id: makeObjectId(),
      userId: userA,
      productDoc: prodProduce,
      quantity: 200,
      minimumStock: 100,
      storageLocation: 'Fridge',
      expiryDate: new Date('2026-12-11T00:00:00.000Z'),
    },
    // 2. Expired (-1 day), low stock (1 <= 2), Fridge
    {
      _id: makeObjectId(),
      userId: userA,
      productDoc: prodDairy,
      quantity: 1,
      minimumStock: 2,
      storageLocation: 'Fridge',
      expiryDate: new Date('2026-12-09T00:00:00.000Z'),
    },
    // 3. Null expiryDate, low stock (0 <= 0), Pantry
    {
      _id: makeObjectId(),
      userId: userA,
      productDoc: prodPantry,
      quantity: 0,
      minimumStock: 0,
      storageLocation: 'Pantry',
      expiryDate: null,
    },
  ];

  const userATransactions = [
    {
      _id: makeObjectId(),
      userId: userA,
      inventoryId: userAInventories[1]._id,
      productId: { _id: prodDairy._id, name: 'Whole Milk', unit: 'L' },
      type: 'CONSUME',
      quantityChange: 1,
      previousQuantity: 2,
      newQuantity: 1,
      note: 'Breakfast',
      createdAt: new Date('2026-12-10T08:00:00.000Z'),
    },
  ];

  const FakeInventoryModel = {
    aggregate: async (pipeline) => {
      const targetUserId = String(pipeline[0].$match.userId);
      if (targetUserId === String(userB)) {
        return [
          {
            summary: [],
            categoryDistribution: [],
            storageDistribution: [],
            expiringItems: [],
            lowStockItems: [],
          },
        ];
      }
      return [
        {
          summary: [
            {
              totalItems: 3,
              lowStockCount: 2,
              expiringSoonCount: 1,
              expiredCount: 1,
            },
          ],
          categoryDistribution: [
            { _id: 'Dairy', items: 1 },
            { _id: 'Pantry', items: 1 },
            { _id: 'Produce', items: 1 },
          ],
          storageDistribution: [
            { _id: 'Fridge', items: 2 },
            { _id: 'Pantry', items: 1 },
          ],
          expiringItems: [userAInventories[1], userAInventories[0]],
          lowStockItems: [userAInventories[2], userAInventories[1]],
        },
      ];
    },
  };

  const FakeTransactionModel = {
    find: (filter) => ({
      populate: () => ({
        sort: () => ({
          limit: async () =>
            String(filter.userId) === String(userA) ? userATransactions : [],
        }),
      }),
    }),
  };

  // Verify pipeline scopes to userId first
  const pipeline = buildDashboardInventoryPipeline({ userId: userA, referenceDate });
  assert.equal(String(pipeline[0].$match.userId), String(userA));

  // User A summary
  const summaryA = await getUserDashboardSummary(userA, {
    InventoryModel: FakeInventoryModel,
    TransactionModel: FakeTransactionModel,
    referenceDate,
  });

  assert.deepEqual(summaryA.summary, {
    totalItems: 3,
    lowStockCount: 2,
    expiringSoonCount: 1,
    expiredCount: 1,
  });
  assert.deepEqual(summaryA.categoryDistribution, [
    { category: 'Dairy', items: 1 },
    { category: 'Pantry', items: 1 },
    { category: 'Produce', items: 1 },
  ]);
  assert.deepEqual(summaryA.storageDistribution, [
    { location: 'Fridge', items: 2 },
    { location: 'Pantry', items: 1 },
  ]);
  assert.equal(summaryA.expiringItems.length, 2);
  assert.equal(summaryA.expiringItems[0].status, 'Expired');
  assert.equal(summaryA.expiringItems[1].status, 'Expiring Soon');
  assert.equal(summaryA.lowStockItems.length, 2);
  assert.equal(summaryA.lowStockItems[0].quantity, 0);
  assert.equal(summaryA.recentActivity.length, 1);
  assert.equal(summaryA.recentActivity[0].productName, 'Whole Milk');

  // Empty inventory / User B isolation
  const summaryB = await getUserDashboardSummary(userB, {
    InventoryModel: FakeInventoryModel,
    TransactionModel: FakeTransactionModel,
    referenceDate,
  });
  assert.deepEqual(summaryB, {
    summary: {
      totalItems: 0,
      lowStockCount: 0,
      expiringSoonCount: 0,
      expiredCount: 0,
    },
    categoryDistribution: [],
    storageDistribution: [],
    expiringItems: [],
    lowStockItems: [],
    recentActivity: [],
  });
});

test('GET /api/v1/dashboard/summary enforces auth, user isolation, and centralized error handling', async () => {
  const prevJwtSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = TEST_JWT_SECRET;

  const userA = makeObjectId();
  const tokenA = makeAuthToken(userA);

  const origUserFindById = User.findById;
  const origInvAggregate = Inventory.aggregate;
  const origTxFind = Transaction.find;

  let simulateDbError = false;

  User.findById = async (id) =>
    String(id) === String(userA)
      ? { _id: userA, name: 'User A', email: 'a@test.com' }
      : null;

  Inventory.aggregate = async (pipeline) => {
    if (simulateDbError) {
      throw new Error('Simulated aggregation failure');
    }
    assert.equal(String(pipeline[0].$match.userId), String(userA));
    return [
      {
        summary: [{ totalItems: 2, lowStockCount: 1, expiringSoonCount: 1, expiredCount: 0 }],
        categoryDistribution: [{ _id: 'Produce', items: 2 }],
        storageDistribution: [{ _id: 'Fridge', items: 2 }],
        expiringItems: [],
        lowStockItems: [],
      },
    ];
  };

  Transaction.find = (filter) => {
    assert.equal(String(filter.userId), String(userA));
    return {
      populate: () => ({
        sort: () => ({
          limit: async () => [],
        }),
      }),
    };
  };

  const { server, port } = await startTestServer();

  try {
    // 1. Unauthenticated -> 401
    const unauth = await httpJson(port, { path: '/api/v1/dashboard/summary' });
    assert.equal(unauth.status, 401);

    // 2. Authenticated -> 200
    const okRes = await httpJson(port, {
      path: '/api/v1/dashboard/summary',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.equal(okRes.status, 200);
    assert.equal(okRes.json.success, true);
    assert.equal(okRes.json.data.summary.totalItems, 2);
    assert.deepEqual(okRes.json.data.categoryDistribution, [
      { category: 'Produce', items: 2 },
    ]);

    // 3. Database / aggregation error -> centralized 500
    simulateDbError = true;
    const errRes = await httpJson(port, {
      path: '/api/v1/dashboard/summary',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.equal(errRes.status, 500);
    assert.equal(errRes.json.success, false);
  } finally {
    server.close();
    User.findById = origUserFindById;
    Inventory.aggregate = origInvAggregate;
    Transaction.find = origTxFind;
    if (prevJwtSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = prevJwtSecret;
  }
});
