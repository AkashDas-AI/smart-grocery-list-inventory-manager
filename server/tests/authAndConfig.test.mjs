import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { createApp } from '../src/app.js';
import { validateEnv, validateMongoUri } from '../src/config/env.js';
import User from '../src/models/User.js';

const TEST_JWT_SECRET = 'controlled-auth-test-jwt-secret-key-32b';

function makeObjectId() {
  return new mongoose.Types.ObjectId();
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

test('validateEnv and validateMongoUri validate configuration and sanitize credential errors', () => {
  const valid = validateEnv({
    NODE_ENV: 'test',
    PORT: '5050',
    CLIENT_URL: 'http://localhost:5173',
    MONGO_URI: 'mongodb://user:secret@host1:27017,host2:27017/db?replicaSet=rs0&ssl=true',
  });
  assert.equal(valid.port, 5050);
  assert.equal(valid.nodeEnv, 'test');

  assert.throws(() => validateEnv({ PORT: '99999' }), /Invalid PORT/);
  assert.throws(() => validateEnv({ NODE_ENV: 'staging' }), /Invalid NODE_ENV/);
  assert.throws(() => validateEnv({ CLIENT_URL: 'ftp://bad' }), /Invalid CLIENT_URL/);

  assert.throws(() => validateMongoUri(''), /MONGO_URI is not configured/);
  assert.throws(
    () => validateMongoUri('http://user:supersecret@example.com'),
    (err) => !err.message.includes('supersecret')
  );
});

test('User model normalizes email, enforces validation, excludes password in JSON, and compares hashes', async () => {
  const user = new User({
    name: '  Akash Das  ',
    email: '  AKASH@Example.COM ',
    password: 'StrongPassword123',
  });
  await user.validate();

  assert.equal(user.name, 'Akash Das');
  assert.equal(user.email, 'akash@example.com');

  const json = user.toJSON();
  assert.equal(json.password, undefined);

  const hash = await bcrypt.hash('StrongPassword123', 4);
  user.password = hash;
  assert.equal(await user.comparePassword('StrongPassword123'), true);
  assert.equal(await user.comparePassword('WrongPassword'), false);
  assert.equal(await user.comparePassword(null), false);
});

test('Auth API and middleware handle register, login, me, conflicts, and invalid/expired JWTs', async () => {
  const prevJwtSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = TEST_JWT_SECRET;

  const userId = makeObjectId();
  const storedHash = await bcrypt.hash('Password123!', 4);
  let registeredEmail = null;

  const origFindOne = User.findOne;
  const origCreate = User.create;
  const origFindById = User.findById;

  User.findOne = (query) => {
    const email = query?.email;
    const match =
      email === registeredEmail
        ? {
            _id: userId,
            name: 'Akash Das',
            email: registeredEmail,
            password: storedHash,
            comparePassword: (candidate) => bcrypt.compare(candidate, storedHash),
          }
        : null;

    return {
      select() {
        return Promise.resolve(match);
      },
      then(resolve, reject) {
        return Promise.resolve(match).then(resolve, reject);
      },
    };
  };

  User.create = async ({ name, email }) => {
    registeredEmail = email;
    return {
      _id: userId,
      name,
      email,
    };
  };

  User.findById = async (id) => {
    if (String(id) === userId.toString() && registeredEmail) {
      return { _id: userId, name: 'Akash Das', email: registeredEmail };
    }
    return null;
  };

  const { server, port } = await startTestServer();
  try {
    // 1. Register validation failure
    const badReg = await httpJson(port, {
      method: 'POST',
      path: '/api/v1/auth/register',
      body: { name: 'A', email: 'bad-email', password: '123' },
    });
    assert.equal(badReg.status, 400);
    assert.equal(badReg.json.success, false);

    // 2. Register success
    const regRes = await httpJson(port, {
      method: 'POST',
      path: '/api/v1/auth/register',
      body: { name: 'Akash Das', email: 'Akash@Test.com', password: 'Password123!' },
    });
    assert.equal(regRes.status, 201);
    assert.equal(regRes.json.data.user.email, 'akash@test.com');
    assert.equal(regRes.json.data.user.password, undefined);
    assert.ok(regRes.json.data.token);

    // 3. Duplicate email conflict
    const dupRes = await httpJson(port, {
      method: 'POST',
      path: '/api/v1/auth/register',
      body: { name: 'Akash Das', email: 'akash@test.com', password: 'Password123!' },
    });
    assert.equal(dupRes.status, 409);

    // 4. Login wrong password
    const badLogin = await httpJson(port, {
      method: 'POST',
      path: '/api/v1/auth/login',
      body: { email: 'akash@test.com', password: 'WrongPassword!' },
    });
    assert.equal(badLogin.status, 401);

    // 5. Login success
    const loginRes = await httpJson(port, {
      method: 'POST',
      path: '/api/v1/auth/login',
      body: { email: 'akash@test.com', password: 'Password123!' },
    });
    assert.equal(loginRes.status, 200);
    const token = loginRes.json.data.token;

    // 6. /me missing / malformed / invalid / expired tokens
    const noAuth = await httpJson(port, { path: '/api/v1/auth/me' });
    assert.equal(noAuth.status, 401);

    const malformed = await httpJson(port, {
      path: '/api/v1/auth/me',
      headers: { Authorization: 'Token abc' },
    });
    assert.equal(malformed.status, 401);

    const invalidSig = await httpJson(port, {
      path: '/api/v1/auth/me',
      headers: { Authorization: 'Bearer invalid.jwt.token' },
    });
    assert.equal(invalidSig.status, 401);

    const expiredToken = jwt.sign({ sub: userId.toString() }, TEST_JWT_SECRET, {
      expiresIn: -10,
    });
    const expiredRes = await httpJson(port, {
      path: '/api/v1/auth/me',
      headers: { Authorization: `Bearer ${expiredToken}` },
    });
    assert.equal(expiredRes.status, 401);

    // 7. /me authenticated success
    const meRes = await httpJson(port, {
      path: '/api/v1/auth/me',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.equal(meRes.status, 200);
    assert.equal(meRes.json.data.user.email, 'akash@test.com');
  } finally {
    server.close();
    User.findOne = origFindOne;
    User.create = origCreate;
    User.findById = origFindById;
    if (prevJwtSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = prevJwtSecret;
    }
  }
});
