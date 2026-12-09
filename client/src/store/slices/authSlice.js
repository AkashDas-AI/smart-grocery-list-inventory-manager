import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  registerUser,
  loginUser,
  fetchCurrentUser,
} from '../../services/authService.js';
import {
  getStoredToken,
  setStoredToken,
  clearStoredToken,
} from '../../services/tokenStorage.js';

export const registerThunk = createAsyncThunk(
  'auth/register',
  async ({ name, email, password }, { rejectWithValue }) => {
    try {
      const data = await registerUser({ name, email, password });
      setStoredToken(data.token);
      return data;
    } catch (error) {
      return rejectWithValue(error?.message || 'Registration failed.');
    }
  }
);

export const loginThunk = createAsyncThunk(
  'auth/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const data = await loginUser({ email, password });
      setStoredToken(data.token);
      return data;
    } catch (error) {
      return rejectWithValue(error?.message || 'Login failed.');
    }
  }
);

export const restoreSessionThunk = createAsyncThunk(
  'auth/restoreSession',
  async (_, { rejectWithValue }) => {
    const token = getStoredToken();
    if (!token) {
      return rejectWithValue('No stored session token.');
    }
    try {
      const data = await fetchCurrentUser();
      return { user: data.user, token };
    } catch (error) {
      clearStoredToken();
      return rejectWithValue(error?.message || 'Session restoration failed.');
    }
  }
);

const initialToken = getStoredToken();

const initialState = {
  user: null,
  token: initialToken,
  isAuthenticated: false,
  status: initialToken ? 'restoring' : 'idle',
  isRestoring: Boolean(initialToken),
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      clearStoredToken();
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.status = 'idle';
      state.isRestoring = false;
      state.error = null;
    },
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(registerThunk.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(registerThunk.fulfilled, (state, action) => {
        state.status = 'authenticated';
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.isRestoring = false;
        state.error = null;
      })
      .addCase(registerThunk.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload || 'Registration failed.';
      })
      .addCase(loginThunk.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.status = 'authenticated';
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.isRestoring = false;
        state.error = null;
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload || 'Login failed.';
      })
      .addCase(restoreSessionThunk.pending, (state) => {
        state.status = 'restoring';
        state.isRestoring = true;
        state.error = null;
      })
      .addCase(restoreSessionThunk.fulfilled, (state, action) => {
        state.status = 'authenticated';
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.isRestoring = false;
        state.error = null;
      })
      .addCase(restoreSessionThunk.rejected, (state) => {
        state.status = 'idle';
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.isRestoring = false;
        state.error = null;
      });
  },
});

export const { logout, clearAuthError } = authSlice.actions;

export const selectCurrentUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectAuthStatus = (state) => state.auth.status;
export const selectIsAuthLoading = (state) => state.auth.status === 'loading';
export const selectIsAuthRestoring = (state) => state.auth.isRestoring;
export const selectAuthError = (state) => state.auth.error;

export default authSlice.reducer;
