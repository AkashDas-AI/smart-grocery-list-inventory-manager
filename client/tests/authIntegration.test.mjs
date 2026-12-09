import test from 'node:test';
import assert from 'node:assert/strict';
import { configureStore } from '@reduxjs/toolkit';
import { AxiosError } from 'axios';
import apiClient from '../src/services/apiClient.js';
import {
  registerUser,
  loginUser,
  fetchCurrentUser,
} from '../src/services/authService.js';
import {
  getStoredToken,
  setStoredToken,
  clearStoredToken,
} from '../src/services/tokenStorage.js';
import authReducer, {
  registerThunk,
  loginThunk,
  restoreSessionThunk,
  logout,
  clearAuthError,
  selectCurrentUser,
  selectIsAuthenticated,
  selectAuthStatus,
  selectIsAuthLoading,
  selectIsAuthRestoring,
  selectAuthError,
} from '../src/store/slices/authSlice.js';

function createMockSessionStorage() {
  const store = new Map();
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
  };
}

function withMockWindowSessionStorage(fn) {
  const prevWindow = globalThis.window;
  const sessionStorage = createMockSessionStorage();
  globalThis.window = { sessionStorage };
  return Promise.resolve()
    .then(() => fn(sessionStorage))
    .finally(() => {
      if (prevWindow === undefined) {
        delete globalThis.window;
      } else {
        globalThis.window = prevWindow;
      }
    });
}

function createTestStore() {
  return configureStore({
    reducer: {
      auth: authReducer,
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

test('tokenStorage handles missing window safely and persists/clears tokens in sessionStorage', async () => {
  // Outside browser (no globalThis.window)
  assert.equal(getStoredToken(), null);
  assert.doesNotThrow(() => setStoredToken('abc'));
  assert.doesNotThrow(() => clearStoredToken());

  await withMockWindowSessionStorage((sessionStorage) => {
    assert.equal(getStoredToken(), null);

    setStoredToken('');
    assert.equal(getStoredToken(), null);

    setStoredToken('jwt-token-123');
    assert.equal(getStoredToken(), 'jwt-token-123');
    assert.equal(sessionStorage.getItem('smart_grocery_auth_token'), 'jwt-token-123');

    clearStoredToken();
    assert.equal(getStoredToken(), null);
  });
});

test('authService calls /v1/auth endpoints, unwraps data, and propagates errors', async () => {
  const origAdapter = apiClient.defaults.adapter;
  const calls = [];

  apiClient.defaults.adapter = async (config) => {
    calls.push({ method: config.method, url: config.url, data: config.data });
    if (config.url === '/v1/auth/register') {
      return makeResponse(config, {
        user: { id: 'u1', name: 'Akash Das', email: 'akash@test.com' },
        token: 'reg-token',
      }, 201);
    }
    if (config.url === '/v1/auth/login') {
      return makeResponse(config, {
        user: { id: 'u1', name: 'Akash Das', email: 'akash@test.com' },
        token: 'login-token',
      });
    }
    if (config.url === '/v1/auth/me') {
      return makeResponse(config, {
        user: { id: 'u1', name: 'Akash Das', email: 'akash@test.com' },
      });
    }
    throw new Error(`Unexpected URL: ${config.url}`);
  };

  try {
    const reg = await registerUser({
      name: 'Akash Das',
      email: 'akash@test.com',
      password: 'Password123!',
    });
    assert.equal(reg.token, 'reg-token');
    assert.equal(reg.user.email, 'akash@test.com');

    const login = await loginUser({
      email: 'akash@test.com',
      password: 'Password123!',
    });
    assert.equal(login.token, 'login-token');

    const me = await fetchCurrentUser();
    assert.equal(me.user.id, 'u1');

    assert.deepEqual(
      calls.map((c) => `${c.method?.toUpperCase()} ${c.url}`),
      ['POST /v1/auth/register', 'POST /v1/auth/login', 'GET /v1/auth/me']
    );

    // Failed API response propagation
    apiClient.defaults.adapter = async (config) => {
      throw new AxiosError(
        'Request failed with status code 401',
        'ERR_BAD_REQUEST',
        config,
        null,
        {
          status: 401,
          data: { success: false, message: 'Invalid email or password.' },
          config,
        }
      );
    };

    await assert.rejects(
      () => loginUser({ email: 'akash@test.com', password: 'wrong' }),
      (err) => err?.message === 'Invalid email or password.' && err?.status === 401
    );
  } finally {
    apiClient.defaults.adapter = origAdapter;
  }
});

test('authSlice handles initial state, login/register success & failure, session restore, and logout', async () => {
  const origAdapter = apiClient.defaults.adapter;

  await withMockWindowSessionStorage(async () => {
    const store = createTestStore();

    // 1. Initial unauthenticated state
    assert.equal(selectCurrentUser(store.getState()), null);
    assert.equal(selectIsAuthenticated(store.getState()), false);
    assert.equal(selectAuthStatus(store.getState()), 'idle');
    assert.equal(selectIsAuthLoading(store.getState()), false);
    assert.equal(selectIsAuthRestoring(store.getState()), false);
    assert.equal(selectAuthError(store.getState()), null);

    // 2. Restore with no stored token -> rejected and remains idle
    await store.dispatch(restoreSessionThunk());
    assert.equal(selectIsAuthenticated(store.getState()), false);
    assert.equal(selectAuthStatus(store.getState()), 'idle');
    assert.equal(selectIsAuthRestoring(store.getState()), false);

    // 3. Failed login -> error state + clearAuthError
    apiClient.defaults.adapter = async (config) => {
      throw new AxiosError(
        'Unauthorized',
        'ERR_BAD_REQUEST',
        config,
        null,
        {
          status: 401,
          data: { success: false, message: 'Invalid email or password.' },
          config,
        }
      );
    };

    await store.dispatch(
      loginThunk({ email: 'akash@test.com', password: 'wrong' })
    );
    assert.equal(selectAuthStatus(store.getState()), 'error');
    assert.equal(selectAuthError(store.getState()), 'Invalid email or password.');
    assert.equal(selectIsAuthenticated(store.getState()), false);
    assert.equal(getStoredToken(), null);

    store.dispatch(clearAuthError());
    assert.equal(selectAuthError(store.getState()), null);

    // 4. Successful registration -> authenticated + token stored
    apiClient.defaults.adapter = async (config) => {
      if (config.url === '/v1/auth/register') {
        return makeResponse(config, {
          user: { id: 'u1', name: 'Akash Das', email: 'akash@test.com' },
          token: 'reg-jwt',
        }, 201);
      }
      if (config.url === '/v1/auth/login') {
        return makeResponse(config, {
          user: { id: 'u1', name: 'Akash Das', email: 'akash@test.com' },
          token: 'login-jwt',
        });
      }
      if (config.url === '/v1/auth/me') {
        return makeResponse(config, {
          user: { id: 'u1', name: 'Akash Das', email: 'akash@test.com' },
        });
      }
      throw new Error(`Unexpected URL: ${config.url}`);
    };

    await store.dispatch(
      registerThunk({ name: 'Akash Das', email: 'akash@test.com', password: 'Password123!' })
    );
    assert.equal(selectIsAuthenticated(store.getState()), true);
    assert.equal(selectAuthStatus(store.getState()), 'authenticated');
    assert.equal(selectCurrentUser(store.getState())?.email, 'akash@test.com');
    assert.equal(getStoredToken(), 'reg-jwt');

    // 5. Logout resets state and removes stored token
    store.dispatch(logout());
    assert.equal(selectIsAuthenticated(store.getState()), false);
    assert.equal(selectCurrentUser(store.getState()), null);
    assert.equal(selectAuthStatus(store.getState()), 'idle');
    assert.equal(getStoredToken(), null);

    // 6. Successful login -> authenticated + token stored
    await store.dispatch(
      loginThunk({ email: 'akash@test.com', password: 'Password123!' })
    );
    assert.equal(selectIsAuthenticated(store.getState()), true);
    assert.equal(getStoredToken(), 'login-jwt');

    // 7. Session restoration success with stored token
    const restoredStore = createTestStore();
    await restoredStore.dispatch(restoreSessionThunk());
    assert.equal(selectIsAuthenticated(restoredStore.getState()), true);
    assert.equal(selectCurrentUser(restoredStore.getState())?.id, 'u1');
    assert.equal(selectIsAuthRestoring(restoredStore.getState()), false);

    // 8. Session restoration failure clears stale token and resets to idle
    apiClient.defaults.adapter = async (config) => {
      throw new AxiosError(
        'Token expired',
        'ERR_BAD_REQUEST',
        config,
        null,
        {
          status: 401,
          data: { success: false, message: 'Authentication token has expired.' },
          config,
        }
      );
    };

    await restoredStore.dispatch(restoreSessionThunk());
    assert.equal(selectIsAuthenticated(restoredStore.getState()), false);
    assert.equal(selectAuthStatus(restoredStore.getState()), 'idle');
    assert.equal(selectCurrentUser(restoredStore.getState()), null);
    assert.equal(getStoredToken(), null);
  }).finally(() => {
    apiClient.defaults.adapter = origAdapter;
  });
});
