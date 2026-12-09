import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { createApp } from '../src/app.js';
import User from '../src/models/User.js';
import Inventory from '../src/models/Inventory.js';
import {
  buildInventoryAggregationPipeline,
  queryUserInventory,
} from '../src/services/inventoryQueryService.js';

const TEST_JWT_SECRET = 'controlled-query-engine-test-secret-32b';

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

function getByPath(obj, path) {
  return path.split('.').reduce((acc, part) => (acc == null ? undefined : acc[part]), obj);
}

function evalCondExpr(expr, doc) {
  if (expr.$lte) {
    const [a, b] = expr.$lte.map((k) =>
      typeof k === 'string' && k.startsWith('$') ? getByPath(doc, k.slice(1)) : k
    );
    return a <= b;
  }
  if (expr.$lt) {
    const [a, b] = expr.$lt.map((k) =>
      typeof k === 'string' && k.startsWith('$') ? getByPath(doc, k.slice(1)) : k
    );
    return a < b;
  }
  if (expr.$gte) {
    const [a, b] = expr.$gte.map((k) =>
      typeof k === 'string' && k.startsWith('$') ? getByPath(doc, k.slice(1)) : k
    );
    return a >= b;
  }
  if (expr.$ne) {
    const [a, b] = expr.$ne.map((k) =>
      typeof k === 'string' && k.startsWith('$') ? getByPath(doc, k.slice(1)) : k
    );
    return a !== b;
  }
  if (expr.$and) {
    return expr.$and.every((sub) => evalCondExpr(sub, doc));
  }
  return false;
}

function matchesMongoCond(doc, cond) {
  if (!cond) return true;
  if (cond.$and) return cond.$and.every((c) => matchesMongoCond(doc, c));
  if (cond.$or) return cond.$or.some((c) => matchesMongoCond(doc, c));
  if (cond.$expr) return evalCondExpr(cond.$expr, doc);

  for (const [key, expected] of Object.entries(cond)) {
    const actual = getByPath(doc, key);
    if (expected instanceof RegExp) {
      if (typeof actual !== 'string' || !expected.test(actual)) return false;
    } else if (expected && typeof expected === 'object' && !(expected instanceof Date) && !(expected instanceof mongoose.Types.ObjectId)) {
      if (expected.$in && !expected.$in.includes(actual)) return false;
      if (expected.$all) {
        if (!Array.isArray(actual) || !expected.$all.every((t) => actual.includes(t))) {
          return false;
        }
      }
      if ('$ne' in expected && actual === expected.$ne) return false;
      if ('$lt' in expected) {
        const ok =
          expected.$lt instanceof Date
            ? actual instanceof Date && actual < expected.$lt
            : typeof actual === 'number' && actual < expected.$lt;
        if (!ok) return false;
      }
      if ('$gte' in expected) {
        const ok =
          expected.$gte instanceof Date
            ? actual instanceof Date && actual >= expected.$gte
            : typeof actual === 'number' && actual >= expected.$gte;
        if (!ok) return false;
      }
      if ('$lte' in expected && !(typeof actual === 'number' && actual <= expected.$lte)) return false;
    } else if (Array.isArray(actual)) {
      if (!actual.includes(expected)) return false;
    } else if (expected instanceof mongoose.Types.ObjectId) {
      if (String(actual) !== String(expected)) return false;
    } else if (actual !== expected) {
      return false;
    }
  }
  return true;
}

function runInMemoryAggregation(inventories, groceryItems, pipeline) {
  let docs = inventories.map((inv) => ({ ...inv }));

  for (const stage of pipeline) {
    if (stage.$match) {
      docs = docs.filter((d) => matchesMongoCond(d, stage.$match));
    } else if (stage.$lookup) {
      const { localField, foreignField, as } = stage.$lookup;
      docs = docs.map((d) => ({
        ...d,
        [as]: groceryItems.filter((g) => String(g[foreignField]) === String(d[localField])),
      }));
    } else if (stage.$unwind) {
      const field = stage.$unwind.path.slice(1);
      docs = docs.map((d) => ({
        ...d,
        [field]: Array.isArray(d[field]) ? d[field][0] ?? null : d[field],
      }));
    } else if (stage.$facet) {
      const facetResult = {};
      for (const [branchName, branchStages] of Object.entries(stage.$facet)) {
        let branchDocs = [...docs];
        for (const bs of branchStages) {
          if (bs.$match) {
            branchDocs = branchDocs.filter((d) => matchesMongoCond(d, bs.$match));
          } else if (bs.$sort) {
            const entries = Object.entries(bs.$sort);
            branchDocs.sort((a, b) => {
              for (const [field, dir] of entries) {
                const va = getByPath(a, field);
                const vb = getByPath(b, field);
                if (va == null && vb == null) continue;
                if (va == null) return dir === 1 ? -1 : 1;
                if (vb == null) return dir === 1 ? 1 : -1;
                const cmp =
                  va instanceof Date && vb instanceof Date
                    ? va.getTime() - vb.getTime()
                    : String(va).localeCompare(String(vb), undefined, { numeric: true });
                if (typeof va === 'number' && typeof vb === 'number') {
                  if (va !== vb) return (va - vb) * dir;
                } else if (cmp !== 0) {
                  return cmp * dir;
                }
              }
              return 0;
            });
          } else if (bs.$skip) {
            branchDocs = branchDocs.slice(bs.$skip);
          } else if (bs.$limit) {
            branchDocs = branchDocs.slice(0, bs.$limit);
          } else if (bs.$count) {
            branchDocs = [{ [bs.$count]: branchDocs.length }];
          } else if (bs.$group) {
            if (branchDocs.length === 0) {
              branchDocs = [];
            } else {
              branchDocs = [
                {
                  _id: null,
                  totalItems: branchDocs.length,
                  lowStockCount: branchDocs.filter((d) =>
                    evalCondExpr(bs.$group.lowStockCount.$sum.$cond[0], d)
                  ).length,
                  expiringSoonCount: branchDocs.filter((d) =>
                    evalCondExpr(bs.$group.expiringSoonCount.$sum.$cond[0], d)
                  ).length,
                  expiredCount: branchDocs.filter((d) =>
                    evalCondExpr(bs.$group.expiredCount.$sum.$cond[0], d)
                  ).length,
                },
              ];
            }
          }
        }
        facetResult[branchName] = branchDocs;
      }
      return [facetResult];
    }
  }
  return docs;
}

test('inventoryQueryService handles search, filters, UTC boundaries, presets, sorting, summary, and ownership', async () => {
  const userA = makeObjectId();
  const userB = makeObjectId();
  const referenceDate = new Date('2026-12-10T14:00:00.000Z'); // todayUtc = 2026-12-10

  const prodSpinach = {
    _id: makeObjectId(),
    name: 'Baby Spinach (Organic)',
    genericName: 'Spinach',
    category: 'Produce',
    tags: ['fresh', 'organic', 'perishable'],
    unit: 'g',
    averageShelfLifeDays: 5,
    barcode: '89010001',
  };
  const prodChicken = {
    _id: makeObjectId(),
    name: 'Free-Range Chicken Breast',
    genericName: 'Chicken',
    category: 'Protein & Meat',
    tags: ['protein', 'perishable'],
    unit: 'kg',
    averageShelfLifeDays: 3,
    barcode: '89010002',
  };
  const prodMilk = {
    _id: makeObjectId(),
    name: 'Whole Milk',
    genericName: 'Milk',
    category: 'Dairy',
    tags: ['dairy', 'breakfast'],
    unit: 'L',
    averageShelfLifeDays: 7,
    barcode: '89010003',
  };
  const prodOats = {
    _id: makeObjectId(),
    name: 'Rolled Oats [Bulk]',
    genericName: 'Oats',
    category: 'Pantry',
    tags: ['grain', 'staple'],
    unit: 'g',
    averageShelfLifeDays: 180,
    barcode: null,
  };

  const groceryItems = [prodSpinach, prodChicken, prodMilk, prodOats];

  const inventories = [
    // 1. User A: Spinach -> Fridge, expiring +1 day (2026-12-11), normal stock, price 25
    {
      _id: makeObjectId(),
      userId: userA,
      productId: prodSpinach._id,
      quantity: 300,
      minimumStock: 100,
      storageLocation: 'Fridge',
      purchasePrice: 25,
      expiryDate: new Date('2026-12-11T00:00:00.000Z'),
      createdAt: new Date('2026-12-01T00:00:00.000Z'),
    },
    // 2. User A: Chicken -> Freezer, expiring +3 days (2026-12-13), lowStock (1 <= 2), price 180 (highValuePerishables!)
    {
      _id: makeObjectId(),
      userId: userA,
      productId: prodChicken._id,
      quantity: 1,
      minimumStock: 2,
      storageLocation: 'Freezer',
      purchasePrice: 180,
      expiryDate: new Date('2026-12-13T00:00:00.000Z'),
      createdAt: new Date('2026-12-02T00:00:00.000Z'),
    },
    // 3. User A: Milk -> Fridge, expired (2026-12-09), normal stock (4 > 1), price 12
    {
      _id: makeObjectId(),
      userId: userA,
      productId: prodMilk._id,
      quantity: 4,
      minimumStock: 1,
      storageLocation: 'Fridge',
      purchasePrice: 12,
      expiryDate: new Date('2026-12-09T00:00:00.000Z'),
      createdAt: new Date('2026-12-03T00:00:00.000Z'),
    },
    // 4. User A: Oats -> Pantry, null expiryDate, lowStock (0 <= 0), price 40
    {
      _id: makeObjectId(),
      userId: userA,
      productId: prodOats._id,
      quantity: 0,
      minimumStock: 0,
      storageLocation: 'Pantry',
      purchasePrice: 40,
      expiryDate: null,
      createdAt: new Date('2026-12-04T00:00:00.000Z'),
    },
    // 5. User B: Chicken -> should NEVER leak into User A's items or summary counts!
    {
      _id: makeObjectId(),
      userId: userB,
      productId: prodChicken._id,
      quantity: 0,
      minimumStock: 5,
      storageLocation: 'Fridge',
      purchasePrice: 300,
      expiryDate: new Date('2026-12-01T00:00:00.000Z'),
      createdAt: new Date('2026-12-05T00:00:00.000Z'),
    },
  ];

  const FakeInventoryModel = {
    aggregate: async (pipeline) =>
      runInMemoryAggregation(inventories, groceryItems, pipeline),
  };

  // 1. Default listing & global summary (4 items for User A, 2 lowStock, 2 expiringSoon, 1 expired)
  const def = await queryUserInventory(
    { userId: userA, page: 1, limit: 2 },
    { InventoryModel: FakeInventoryModel, referenceDate }
  );
  assert.equal(def.rawItems.length, 2);
  assert.equal(def.totalItems, 4);
  assert.deepEqual(def.summary, {
    totalItems: 4,
    lowStockCount: 2,
    expiringSoonCount: 2,
    expiredCount: 1,
  });

  // 2. Search by genericName, escaped regex chars, and exact barcode — summary stays global!
  const byGeneric = await queryUserInventory(
    { userId: userA, search: 'chicken' },
    { InventoryModel: FakeInventoryModel, referenceDate }
  );
  assert.equal(byGeneric.totalItems, 1);
  assert.equal(byGeneric.rawItems[0].productDoc.name, 'Free-Range Chicken Breast');
  assert.equal(byGeneric.summary.totalItems, 4);

  const escapedSearch = await queryUserInventory(
    { userId: userA, search: '[Bulk]' },
    { InventoryModel: FakeInventoryModel, referenceDate }
  );
  assert.equal(escapedSearch.totalItems, 1);
  assert.equal(escapedSearch.rawItems[0].productDoc.name, 'Rolled Oats [Bulk]');

  const byBarcode = await queryUserInventory(
    { userId: userA, search: '89010003' },
    { InventoryModel: FakeInventoryModel, referenceDate }
  );
  assert.equal(byBarcode.totalItems, 1);
  assert.equal(byBarcode.rawItems[0].productDoc.name, 'Whole Milk');

  // 3. Location, category, and multi-tag ($all) filters
  const byLoc = await queryUserInventory(
    { userId: userA, location: 'Fridge' },
    { InventoryModel: FakeInventoryModel, referenceDate }
  );
  assert.equal(byLoc.totalItems, 2);

  const byTagsAll = await queryUserInventory(
    { userId: userA, tags: ['fresh', 'organic'] },
    { InventoryModel: FakeInventoryModel, referenceDate }
  );
  assert.equal(byTagsAll.totalItems, 1);
  assert.equal(byTagsAll.rawItems[0].productDoc.name, 'Baby Spinach (Organic)');

  // 4. Alert filters & null expiry exclusion
  const expiredRes = await queryUserInventory(
    { userId: userA, alert: 'expired' },
    { InventoryModel: FakeInventoryModel, referenceDate }
  );
  assert.equal(expiredRes.totalItems, 1);
  assert.equal(expiredRes.rawItems[0].productDoc.name, 'Whole Milk');

  const soonRes = await queryUserInventory(
    { userId: userA, alert: 'expiringSoon' },
    { InventoryModel: FakeInventoryModel, referenceDate }
  );
  assert.equal(soonRes.totalItems, 2);

  const lowRes = await queryUserInventory(
    { userId: userA, alert: 'lowStock' },
    { InventoryModel: FakeInventoryModel, referenceDate }
  );
  assert.equal(lowRes.totalItems, 2);

  // 5. Smart presets + deterministic composition
  const cookTonight = await queryUserInventory(
    { userId: userA, preset: 'cookTonight' },
    { InventoryModel: FakeInventoryModel, referenceDate }
  );
  assert.equal(cookTonight.totalItems, 2);
  assert.equal(cookTonight.rawItems[0].productDoc.name, 'Baby Spinach (Organic)'); // earliest expiry first

  const cookTonightFridge = await queryUserInventory(
    { userId: userA, preset: 'cookTonight', location: 'Fridge' },
    { InventoryModel: FakeInventoryModel, referenceDate }
  );
  assert.equal(cookTonightFridge.totalItems, 1);

  const quickRestock = await queryUserInventory(
    { userId: userA, preset: 'quickRestock' },
    { InventoryModel: FakeInventoryModel, referenceDate }
  );
  // Oats (lowStock, Pantry), Milk (expired, Dairy), Chicken (lowStock, Protein & Meat) -> sorted by category then name
  assert.equal(quickRestock.totalItems, 3);
  assert.deepEqual(
    quickRestock.rawItems.map((r) => r.productDoc.category),
    ['Dairy', 'Pantry', 'Protein & Meat']
  );

  const highValue = await queryUserInventory(
    { userId: userA, preset: 'highValuePerishables' },
    { InventoryModel: FakeInventoryModel, referenceDate }
  );
  assert.equal(highValue.totalItems, 1);
  assert.equal(highValue.rawItems[0].productDoc.name, 'Free-Range Chicken Breast');

  // 6. Sorting allowlist
  const sortPrice = await queryUserInventory(
    { userId: userA, sort: 'purchasePrice' },
    { InventoryModel: FakeInventoryModel, referenceDate }
  );
  assert.deepEqual(
    sortPrice.rawItems.map((r) => r.purchasePrice),
    [180, 40, 25, 12]
  );

  const sortQty = await queryUserInventory(
    { userId: userA, sort: 'quantity' },
    { InventoryModel: FakeInventoryModel, referenceDate }
  );
  assert.deepEqual(
    sortQty.rawItems.map((r) => r.quantity),
    [0, 1, 4, 300]
  );

  // Verify pipeline includes userId scoping first
  const built = buildInventoryAggregationPipeline({ userId: userA, referenceDate });
  assert.equal(String(built[0].$match.userId), String(userA));
});

test('GET /api/v1/inventory validates query allowlists and rejects invalid parameters', async () => {
  const prevJwtSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = TEST_JWT_SECRET;

  const userId = makeObjectId();
  const token = makeAuthToken(userId);
  const origUserFindById = User.findById;
  const origInvAggregate = Inventory.aggregate;

  User.findById = async () => ({ _id: userId, name: 'Test', email: 't@test.com' });
  Inventory.aggregate = async () => [
    {
      items: [],
      totalCount: [],
      summary: [],
    },
  ];

  const { server, port } = await startTestServer();

  try {
    // Unsupported & invalid query params -> 400
    for (const badPath of [
      '/api/v1/inventory?userId=123',
      '/api/v1/inventory?page=0',
      '/api/v1/inventory?limit=101',
      '/api/v1/inventory?location=Garage',
      '/api/v1/inventory?category=InvalidCat',
      '/api/v1/inventory?alert=critical',
      '/api/v1/inventory?preset=unknownPreset',
      '/api/v1/inventory?sort=productName',
    ]) {
      const r = await httpJson(port, {
        path: badPath,
        headers: { Authorization: `Bearer ${token}` },
      });
      assert.equal(r.status, 400, `Expected 400 for ${badPath}`);
    }

    // Valid combined query -> 200 with summary object
    const okRes = await httpJson(port, {
      path: '/api/v1/inventory?preset=cookTonight&location=Fridge&tags=fresh,organic&sort=expiryDate&page=1&limit=10',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(okRes.status, 200);
    assert.deepEqual(okRes.json.data.summary, {
      totalItems: 0,
      lowStockCount: 0,
      expiringSoonCount: 0,
      expiredCount: 0,
    });
  } finally {
    server.close();
    User.findById = origUserFindById;
    Inventory.aggregate = origInvAggregate;
    if (prevJwtSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = prevJwtSecret;
  }
});
