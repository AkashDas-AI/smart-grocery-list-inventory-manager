import apiClient from './apiClient.js';

/**
 * Fetches paginated alerts for the authenticated user.
 * @param {{ page?: number, limit?: number, type?: string, isRead?: string, isDismissed?: string, isActive?: string }} [params]
 * @param {{ signal?: AbortSignal }} [options]
 */
export async function fetchAlerts(
  {
    page = 1,
    limit = 10,
    type = '',
    isRead = '',
    isDismissed = 'false',
    isActive = 'true',
  } = {},
  { signal } = {}
) {
  const queryParams = { page, limit, isDismissed, isActive };

  if (type && type.trim()) {
    queryParams.type = type.trim();
  }
  if (isRead === 'true' || isRead === 'false') {
    queryParams.isRead = isRead;
  }

  const response = await apiClient.get('/v1/alerts', {
    params: queryParams,
    signal,
  });
  return response.data.data;
}

/**
 * Fetches unread and active non-dismissed notification counts for the authenticated user.
 * @param {{ signal?: AbortSignal }} [options]
 */
export async function fetchAlertCounts({ signal } = {}) {
  const response = await apiClient.get('/v1/alerts/unread-count', { signal });
  return response.data.data;
}

/**
 * Marks a notification as read without resolving the underlying alert condition.
 * @param {string} id
 */
export async function markAlertAsRead(id) {
  const response = await apiClient.patch(`/v1/alerts/${id}/read`);
  return response.data.data;
}

/**
 * Dismisses a notification without deleting it or blocking future reactivation.
 * @param {string} id
 */
export async function dismissAlert(id) {
  const response = await apiClient.patch(`/v1/alerts/${id}/dismiss`);
  return response.data.data;
}
