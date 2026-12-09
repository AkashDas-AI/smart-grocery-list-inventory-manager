import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { createApp } from '../src/app.js';
import User from '../src/models/User.js';
import GroceryItem from '../src/models/GroceryItem.js';
import Inventory, {
  STORAGE_LOCATIONS,
  normalizeExpiryDate,
} from '../src/models/Inventory.js';
import Notification from '../src/models/Notification.js';

const TEST_JWT_SECRET = 'controlled-test-jwt-secret-key-32bytes';

function makeValidObjectId() {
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
      const address = server.address();
      resolve({
        server,
        port: address.port,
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

test('Inventory model validates fields, zero values, storage locations, and date-only expiry', async () => {
  const userId = makeValidObjectId();
  const productId = makeValidObjectId();

  for (const location of STORAGE_LOCATIONS) {
    const doc = new Inventory({
      userId,
      productId,
      quantity: 0,
      minimumStock: 0,
      storageLocation: location,
      purchasePrice: 0,
      expiryDate: '2026-12-20',
    });
    await doc.validate();
    assert.equal(doc.expiryDate.toISOString(), '2026-12-20T00:00:00.000Z');
  }

  // Nullable purchasePrice and expiryDate
  const nullableDoc = new Inventory({
    userId,
    productId,
    quantity: 2,
    storageLocation: 'Pantry',
    purchasePrice: null,
    expiryDate: null,
  });
  await nullableDoc.validate();
  assert.equal(nullableDoc.minimumStock, 0);
  assert.equal(nullableDoc.expiryDate, null);

  // Date-only normalization across timestamps
  assert.equal(
    normalizeExpiryDate('2026-12-20T19:45:00.000Z').toISOString(),
    '2026-12-20T00:00:00.000Z'
  );

  // Invalid cases
  await assertValidationError(
    new Inventory({
      userId,
      productId,
      quantity: -1,
      storageLocation: 'Fridge',
    }),
    'quantity'
  );

  await assertValidationError(
    new Inventory({
      userId,
      productId,
      quantity: 1,
      minimumStock: -2,
      storageLocation: 'Fridge',
    }),
    'minimumStock'
  );

  await assertValidationError(
    new Inventory({
      userId,
      productId,
      quantity: 1,
      storageLocation: 'Fridge',
      purchasePrice: -0.01,
    }),
    'purchasePrice'
  );

  await assertValidationError(
    new Inventory({
      userId,
      productId,
      quantity: 1,
      storageLocation: 'Garage',
    }),
    'storageLocation'
  );

  const missingRefs = new Inventory({
    quantity: 1,
    storageLocation: 'Fridge',
  });
  await assertValidationError(missingRefs, 'userId');
  await assertValidationError(missingRefs, 'productId');

  await assertValidationError(
    new Inventory({
      userId,
      productId,
      quantity: 1,
      storageLocation: 'Fridge',
      expiryDate: 'not-a-date',
    }),
    'expiryDate'
  );
});

test('Inventory schema defines required ownership, uniqueness, and query indexes', () => {
  const indexes = Inventory.schema.indexes();
  const hasUniqueTriple = indexes.some(
    ([fields, options]) =>
      fields.userId === 1 &&
      fields.productId === 1 &&
      fields.expiryDate === 1 &&
      options?.unique === true
  );
  const hasExpiryIndex = indexes.some(
    ([fields]) => fields.userId === 1 && fields.expiryDate === 1
  );
  const hasLocationIndex = indexes.some(
    ([fields]) => fields.userId === 1 && fields.storageLocation === 1
  );
  const hasProductIndex = indexes.some(([fields]) => fields.productId === 1);

  assert.equal(hasUniqueTriple, true);
  assert.equal(hasExpiryIndex, true);
  assert.equal(hasLocationIndex, true);
  assert.equal(hasProductIndex, true);
});

test('Inventory API enforces auth, validation, ownership isolation, and CRUD contracts', async () => {
  const prevJwtSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = TEST_JWT_SECRET;

  const userAId = makeValidObjectId();
  const userBId = makeValidObjectId();
  const prodId = makeValidObjectId();
  const missingProdId = makeValidObjectId();
  const invId = makeValidObjectId();

  const tokenA = makeAuthToken(userAId);
  const tokenB = makeAuthToken(userBId);

  // Stub Mongoose model methods for controlled local API testing (no live Atlas)
  const origUserFindById = User.findById;
  const origGroceryFindById = GroceryItem.findById;
  const origInvFind = Inventory.find;
  const origInvCount = Inventory.countDocuments;
  const origInvAggregate = Inventory.aggregate;
  const origInvFindOne = Inventory.findOne;
  const origInvCreate = Inventory.create;
  const origInvUpdate = Inventory.findOneAndUpdate;
  const origInvDelete = Inventory.findOneAndDelete;
  const origNotifFind = Notification.find;
  const origNotifDeleteMany = Notification.deleteMany;
  Notification.find = async () => [];
  Notification.deleteMany = async () => ({ deletedCount: 0 });

  let createdPayload = null;
  let simulateDuplicate = false;

  User.findById = async (id) => {
    const str = String(id);
    if (str === userAId.toString()) {
      return { _id: userAId, name: 'User A', email: 'a@example.com' };
    }
    if (str === userBId.toString()) {
      return { _id: userBId, name: 'User B', email: 'b@example.com' };
    }
    return null;
  };

  GroceryItem.findById = (id) => ({
    select: async () =>
      String(id) === prodId.toString() ? { _id: prodId } : null,
  });

  const sampleDoc = (uid) => ({
    _id: invId,
    userId: uid,
    productId: {
      _id: prodId,
      name: 'Whole Milk',
      genericName: 'Milk',
      category: 'Dairy',
      unit: 'L',
      averageShelfLifeDays: 7,
      barcode: null,
    },
    quantity: 2,
    minimumStock: 1,
    storageLocation: 'Fridge',
    purchasePrice: 4.5,
    expiryDate: new Date('2026-12-20T00:00:00.000Z'),
    createdAt: new Date('2026-12-09T00:00:00.000Z'),
    updatedAt: new Date('2026-12-09T00:00:00.000Z'),
    populate: async function () {
      return this;
    },
  });

  Inventory.find = (filter) => ({
    populate: () => ({
      sort: () => ({
        skip: () => ({
          limit: async () => [sampleDoc(filter.userId)],
        }),
      }),
    }),
  });

  Inventory.countDocuments = async () => 1;

  Inventory.aggregate = async (pipeline) => {
    const matchStage = pipeline.find((s) => s.$match)?.$match || {};
    const doc = sampleDoc(matchStage.userId);
    doc.productDoc = doc.productId;
    return [
      {
        items: [doc],
        totalCount: [{ total: 1 }],
        summary: [
          {
            totalItems: 1,
            lowStockCount: 0,
            expiringSoonCount: 0,
            expiredCount: 0,
          },
        ],
      },
    ];
  };

  Inventory.findOne = (filter) => ({
    populate: async () => {
      if (
        String(filter._id) === invId.toString() &&
        String(filter.userId) === userAId.toString()
      ) {
        return sampleDoc(userAId);
      }
      return null;
    },
  });

  Inventory.create = async (payload) => {
    createdPayload = payload;
    if (simulateDuplicate) {
      const dupErr = new Error('Duplicate key');
      dupErr.code = 11000;
      throw dupErr;
    }
    return sampleDoc(payload.userId);
  };

  Inventory.findOneAndUpdate = (filter, update) => ({
    populate: async () => {
      if (
        String(filter._id) === invId.toString() &&
        String(filter.userId) === userAId.toString()
      ) {
        return {
          ...sampleDoc(userAId),
          ...update.$set,
        };
      }
      return null;
    },
  });

  Inventory.findOneAndDelete = async (filter) => {
    if (
      String(filter._id) === invId.toString() &&
      String(filter.userId) === userAId.toString()
    ) {
      return { _id: invId };
    }
    return null;
  };

  const { server, port } = await startTestServer();

  try {
    // 1. Auth enforcement & regressions
    const unauthInv = await httpJson(port, { path: '/api/v1/inventory' });
    assert.equal(unauthInv.status, 401);

    const unauthPost = await httpJson(port, {
      method: 'POST',
      path: '/api/v1/inventory',
      body: {
        productId: prodId.toString(),
        quantity: 1,
        storageLocation: 'Fridge',
      },
    });
    assert.equal(unauthPost.status, 401);

    const healthRes = await httpJson(port, { path: '/api/health' });
    assert.equal(healthRes.status, 200);

    const unauthMe = await httpJson(port, { path: '/api/v1/auth/me' });
    assert.equal(unauthMe.status, 401);

    const unauthGrocery = await httpJson(port, { path: '/api/v1/grocery-items' });
    assert.equal(unauthGrocery.status, 401);

    // 2. Invalid ObjectIds and invalid bodies -> 400
    const badIdRes = await httpJson(port, {
      path: '/api/v1/inventory/not-an-id',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.equal(badIdRes.status, 400);

    const negQtyRes = await httpJson(port, {
      method: 'POST',
      path: '/api/v1/inventory',
      headers: { Authorization: `Bearer ${tokenA}` },
      body: {
        productId: prodId.toString(),
        quantity: -3,
        storageLocation: 'Fridge',
      },
    });
    assert.equal(negQtyRes.status, 400);

    const negPriceRes = await httpJson(port, {
      method: 'POST',
      path: '/api/v1/inventory',
      headers: { Authorization: `Bearer ${tokenA}` },
      body: {
        productId: prodId.toString(),
        quantity: 1,
        storageLocation: 'Fridge',
        purchasePrice: -1,
      },
    });
    assert.equal(negPriceRes.status, 400);

    // 3. Missing GroceryItem reference -> 404
    const missingProdRes = await httpJson(port, {
      method: 'POST',
      path: '/api/v1/inventory',
      headers: { Authorization: `Bearer ${tokenA}` },
      body: {
        productId: missingProdId.toString(),
        quantity: 1,
        storageLocation: 'Fridge',
      },
    });
    assert.equal(missingProdRes.status, 404);

    // 4. Create ignores spoofed userId in body and uses req.user.id -> 201
    const createRes = await httpJson(port, {
      method: 'POST',
      path: '/api/v1/inventory',
      headers: { Authorization: `Bearer ${tokenA}` },
      body: {
        userId: userBId.toString(),
        productId: prodId.toString(),
        quantity: 2,
        minimumStock: 1,
        storageLocation: 'Fridge',
        purchasePrice: 4.5,
        expiryDate: '2026-12-20',
      },
    });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.json.success, true);
    assert.equal(createdPayload.userId, userAId.toString());
    assert.equal(createRes.json.data.item.userId, userAId.toString());
    assert.equal(createRes.json.data.item.expiryDate, '2026-12-20');
    assert.equal(createRes.json.data.item.product.name, 'Whole Milk');

    // 5. Duplicate product/expiry -> 409
    simulateDuplicate = true;
    const dupRes = await httpJson(port, {
      method: 'POST',
      path: '/api/v1/inventory',
      headers: { Authorization: `Bearer ${tokenA}` },
      body: {
        productId: prodId.toString(),
        quantity: 2,
        storageLocation: 'Fridge',
        expiryDate: '2026-12-20',
      },
    });
    assert.equal(dupRes.status, 409);
    simulateDuplicate = false;

    // 6. List scoped to authenticated user -> 200
    const listRes = await httpJson(port, {
      path: '/api/v1/inventory?page=1&limit=10',
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.equal(listRes.status, 200);
    assert.equal(listRes.json.data.items.length, 1);
    assert.equal(listRes.json.data.pagination.totalItems, 1);

    // 7. Ownership isolation: User B cannot read, update, or delete User A's record (404)
    const getBRes = await httpJson(port, {
      path: `/api/v1/inventory/${invId}`,
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    assert.equal(getBRes.status, 404);

    const patchBRes = await httpJson(port, {
      method: 'PATCH',
      path: `/api/v1/inventory/${invId}`,
      headers: { Authorization: `Bearer ${tokenB}` },
      body: { quantity: 99 },
    });
    assert.equal(patchBRes.status, 404);

    const delBRes = await httpJson(port, {
      method: 'DELETE',
      path: `/api/v1/inventory/${invId}`,
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    assert.equal(delBRes.status, 404);

    // 8. User A can read, update, and delete own record -> 200
    const getARes = await httpJson(port, {
      path: `/api/v1/inventory/${invId}`,
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.equal(getARes.status, 200);

    const patchARes = await httpJson(port, {
      method: 'PATCH',
      path: `/api/v1/inventory/${invId}`,
      headers: { Authorization: `Bearer ${tokenA}` },
      body: { quantity: 5 },
    });
    assert.equal(patchARes.status, 200);
    assert.equal(patchARes.json.data.item.quantity, 5);

    const delARes = await httpJson(port, {
      method: 'DELETE',
      path: `/api/v1/inventory/${invId}`,
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    assert.equal(delARes.status, 200);
    assert.equal(delARes.json.data.deletedId, invId.toString());
  } finally {
    server.close();
    User.findById = origUserFindById;
    GroceryItem.findById = origGroceryFindById;
    Inventory.find = origInvFind;
    Inventory.countDocuments = origInvCount;
    Inventory.aggregate = origInvAggregate;
    Inventory.findOne = origInvFindOne;
    Inventory.create = origInvCreate;
    Inventory.findOneAndUpdate = origInvUpdate;
    Inventory.findOneAndDelete = origInvDelete;
    Notification.find = origNotifFind;
    Notification.deleteMany = origNotifDeleteMany;
    if (prevJwtSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = prevJwtSecret;
    }
  }
});
