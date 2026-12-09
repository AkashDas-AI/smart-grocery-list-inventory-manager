import apiClient from './apiClient.js';

/**
 * Fetches the authenticated user's live dashboard summary data.
 * @param {{ signal?: AbortSignal }} [options]
 */
export async function fetchDashboardSummary({ signal } = {}) {
  const response = await apiClient.get('/v1/dashboard/summary', { signal });
  return response.data.data;
}
