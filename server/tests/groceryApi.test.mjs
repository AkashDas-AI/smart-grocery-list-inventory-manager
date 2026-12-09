import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { createApp } from '../src/app.js';
import User from '../src/models/User.js';
import Inventory from '../src/models/Inventory.js';
import GroceryItem, {
  GROCERY_CATEGORIES,
  GROCERY_UNITS,
  normalizeBarcode,
  normalizeTags,
} from '../src/models/GroceryItem.js';

const TEST_JWT_SECRET = 'controlled-grocery-test-secret-key-32b';

function makeObjectId() {
  return new mongoose.Types.ObjectId();
}

function makeAuthToken(userId) {
  return jwt.sign({ sub: userId.toString() }, TEST_JWT_SECRET, { expiresIn: '1h' });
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

test('GroceryItem schema validates canonical categories, units, tags, and barcode normalization', async () => {
  assert.ok(GROCERY_CATEGORIES.includes('Protein & Meat'));
  assert.equal(GROCERY_CATEGORIES.length, 7);
  assert.equal(GROCERY_UNITS.length, 8);
  assert.equal(normalizeBarcode('  '), null);
  assert.equal(normalizeBarcode(' 890123 '), '890123');
  assert.deepEqual(normalizeTags([' Organic ', 'organic', 'DAIRY', '']), ['organic', 'dairy']);

  const valid = new GroceryItem({
    name: 'Chicken Breast',
    category: 'Protein & Meat',
    unit: 'kg',
    tags: ['Fresh', 'fresh', 'Protein'],
    averageShelfLifeDays: 5,
    barcode: ' 890123456 ',
  });
  await valid.validate();
  assert.deepEqual(valid.tags, ['fresh', 'protein']);
  assert.equal(valid.barcode, '890123456');

  const invalidCategory = new GroceryItem({
    name: 'Test Item',
    category: 'InvalidCategory',
    unit: 'pcs',
  });
  await assert.rejects(() => invalidCategory.validate(), { name: 'ValidationError' });
});

test('GroceryItem API enforces auth, validation, CRUD, duplicate barcode conflict, and referential delete guard', async () => {
  const prevJwtSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = TEST_JWT_SECRET;

  const userId = makeObjectId();
  const token = makeAuthToken(userId);
  const items = new Map();
  let referencedProductId = null;

  const origUserFindById = User.findById;
  const origFind = GroceryItem.find;
  const origCount = GroceryItem.countDocuments;
  const origFindById = GroceryItem.findById;
  const origCreate = GroceryItem.create;
  const origFindByIdAndUpdate = GroceryItem.findByIdAndUpdate;
  const origFindByIdAndDelete = GroceryItem.findByIdAndDelete;
  const origInvCount = Inventory.countDocuments;

  User.findById = async (id) =>
    String(id) === userId.toString()
      ? { _id: userId, name: 'Test User', email: 'user@test.com' }
      : null;

  GroceryItem.find = (filter = {}) => {
    let list = Array.from(items.values());
    if (filter.category) {
      list = list.filter((i) => i.category === filter.category);
    }
    const chain = {
      sort() {
        return chain;
      },
      skip() {
        return chain;
      },
      limit() {
        return Promise.resolve(list);
      },
    };
    return chain;
  };
  GroceryItem.countDocuments = async (filter = {}) => {
    let list = Array.from(items.values());
    if (filter.category) {
      list = list.filter((i) => i.category === filter.category);
    }
    return list.length;
  };
  GroceryItem.findById = async (id) => items.get(String(id)) || null;
  GroceryItem.create = async (payload) => {
    if (
      payload.barcode &&
      Array.from(items.values()).some((i) => i.barcode === payload.barcode)
    ) {
      const err = new Error('Duplicate key');
      err.code = 11000;
      throw err;
    }
    const doc = {
      _id: makeObjectId(),
      ...payload,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    items.set(doc._id.toString(), doc);
    return doc;
  };
  GroceryItem.findByIdAndUpdate = async (id, { $set }) => {
    const existing = items.get(String(id));
    if (!existing) return null;
    const updated = { ...existing, ...$set, updatedAt: new Date() };
    items.set(String(id), updated);
    return updated;
  };
  GroceryItem.findByIdAndDelete = async (id) => {
    const existing = items.get(String(id));
    if (!existing) return null;
    items.delete(String(id));
    return existing;
  };
  Inventory.countDocuments = async ({ productId }) =>
    String(productId) === String(referencedProductId) ? 1 : 0;

  const { server, port } = await startTestServer();
  try {
    // 1. Unauthenticated request rejected
    const unauth = await httpJson(port, { path: '/api/v1/grocery-items' });
    assert.equal(unauth.status, 401);

    // 2. Validation failure on invalid category
    const invalidCreate = await httpJson(port, {
      method: 'POST',
      path: '/api/v1/grocery-items',
      headers: { Authorization: `Bearer ${token}` },
      body: { name: 'Milk', category: 'Unknown', unit: 'L' },
    });
    assert.equal(invalidCreate.status, 400);

    // 3. Create item
    const createRes = await httpJson(port, {
      method: 'POST',
      path: '/api/v1/grocery-items',
      headers: { Authorization: `Bearer ${token}` },
      body: {
        name: 'Toned Milk',
        category: 'Dairy',
        unit: 'L',
        barcode: '890111222',
        tags: ['Daily', 'Cold'],
      },
    });
    assert.equal(createRes.status, 201);
    const createdId = createRes.json.data.item.id;
    assert.equal(createRes.json.data.item.barcode, '890111222');

    // 4. Duplicate barcode conflict (409)
    const dupRes = await httpJson(port, {
      method: 'POST',
      path: '/api/v1/grocery-items',
      headers: { Authorization: `Bearer ${token}` },
      body: {
        name: 'Another Milk',
        category: 'Dairy',
        unit: 'L',
        barcode: '890111222',
      },
    });
    assert.equal(dupRes.status, 409);

    // 5. List & Get by ID & 404
    const listRes = await httpJson(port, {
      path: '/api/v1/grocery-items?category=Dairy',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(listRes.status, 200);
    assert.equal(listRes.json.data.items.length, 1);

    const notFoundRes = await httpJson(port, {
      path: `/api/v1/grocery-items/${makeObjectId()}`,
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(notFoundRes.status, 404);

    // 6. Update item
    const patchRes = await httpJson(port, {
      method: 'PATCH',
      path: `/api/v1/grocery-items/${createdId}`,
      headers: { Authorization: `Bearer ${token}` },
      body: { name: 'Full Cream Milk' },
    });
    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.json.data.item.name, 'Full Cream Milk');

    // 7. Delete blocked when referenced by Inventory (409), then succeeds when unreferenced
    referencedProductId = createdId;
    const blockedDel = await httpJson(port, {
      method: 'DELETE',
      path: `/api/v1/grocery-items/${createdId}`,
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(blockedDel.status, 409);

    referencedProductId = null;
    const delRes = await httpJson(port, {
      method: 'DELETE',
      path: `/api/v1/grocery-items/${createdId}`,
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(delRes.status, 200);
    assert.equal(delRes.json.data.deletedId, createdId);
  } finally {
    server.close();
    User.findById = origUserFindById;
    GroceryItem.find = origFind;
    GroceryItem.countDocuments = origCount;
    GroceryItem.findById = origFindById;
    GroceryItem.create = origCreate;
    GroceryItem.findByIdAndUpdate = origFindByIdAndUpdate;
    GroceryItem.findByIdAndDelete = origFindByIdAndDelete;
    Inventory.countDocuments = origInvCount;
    if (prevJwtSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = prevJwtSecret;
    }
  }
});
