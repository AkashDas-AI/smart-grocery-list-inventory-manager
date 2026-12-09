import axios from 'axios';
import { getStoredToken, clearStoredToken } from './tokenStorage.js';

const DEFAULT_TIMEOUT_MS = 10000;

let unauthorizedHandler = null;

/**
 * Registers a single handler invoked when a protected API request returns 401.
 * Decouples apiClient from Redux store to prevent circular imports.
 * @param {(() => void) | null} handler
 */
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = typeof handler === 'function' ? handler : null;
}

/**
 * Normalizes Axios/network errors into a predictable shape for UI and Redux handling.
 * Never includes tokens or secrets.
 * @param {unknown} error
 * @returns {{ message: string, status: number | null, code: string | null }}
 */
export function normalizeApiError(error) {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status ?? null;
    const serverMessage = error.response?.data?.message;
    const message =
      serverMessage ||
      (error.code === 'ECONNABORTED'
        ? 'The request timed out. Please try again.'
        : error.message || 'An unexpected network error occurred.');

    return {
      message,
      status,
      code: error.code ?? null,
    };
  }

  return {
    message: error instanceof Error ? error.message : 'An unexpected error occurred.',
    status: null,
    code: null,
  };
}

/**
 * Centralized Axios instance configured for backend API integration.
 * Uses VITE_API_BASE_URL when set, falling back to `/api` (Vite dev proxy).
 */
export const apiClient = axios.create({
  baseURL: import.meta.env?.VITE_API_BASE_URL || '/api',
  timeout: DEFAULT_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    } else if (config.headers?.Authorization) {
      delete config.headers.Authorization;
    }
    return config;
  },
  (error) => Promise.reject(normalizeApiError(error))
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = axios.isAxiosError(error) ? error.response?.status : null;
    const requestUrl = axios.isAxiosError(error) ? error.config?.url || '' : '';
    const isAuthCredentialEndpoint =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

    if (status === 401 && !isAuthCredentialEndpoint && getStoredToken()) {
      clearStoredToken();
      unauthorizedHandler?.();
    }

    return Promise.reject(normalizeApiError(error));
  }
);

export default apiClient;
