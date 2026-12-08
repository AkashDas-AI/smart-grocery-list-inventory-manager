import axios from 'axios';

const DEFAULT_TIMEOUT_MS = 10000;

/**
 * Normalizes Axios/network errors into a predictable shape for UI and Redux handling.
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
 * Centralized Axios instance configured for future backend API integration.
 * Uses VITE_API_BASE_URL when set, falling back to `/api` (Vite dev proxy).
 */
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: DEFAULT_TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(normalizeApiError(error))
);

export default apiClient;
