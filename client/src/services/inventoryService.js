import apiClient from './apiClient.js';

/**
 * Fetches paginated inventory items owned by the authenticated user.
 * @param {{ page?: number, limit?: number }} [params]
 * @param {{ signal?: AbortSignal }} [options]
 */
export async function fetchInventoryItems(
  { page = 1, limit = 10 } = {},
  { signal } = {}
) {
  const response = await apiClient.get('/v1/inventory', {
    params: { page, limit },
    signal,
  });
  return response.data.data;
}

/**
 * Fetches a single inventory record by ID.
 * @param {string} id
 */
export async function fetchInventoryItemById(id) {
  const response = await apiClient.get(`/v1/inventory/${id}`);
  return response.data.data;
}

/**
 * Creates a new user-owned inventory record.
 * @param {Record<string, unknown>} payload
 */
export async function createInventoryItem(payload) {
  const response = await apiClient.post('/v1/inventory', payload);
  return response.data.data;
}

/**
 * Updates permitted fields on an existing inventory record.
 * @param {string} id
 * @param {Record<string, unknown>} payload
 */
export async function updateInventoryItem(id, payload) {
  const response = await apiClient.patch(`/v1/inventory/${id}`, payload);
  return response.data.data;
}

/**
 * Deletes a user-owned inventory record by ID.
 * @param {string} id
 */
export async function deleteInventoryItem(id) {
  const response = await apiClient.delete(`/v1/inventory/${id}`);
  return response.data.data;
}

/**
 * Records an atomic inventory quantity transaction (ADD, RESTOCK, CONSUME, ADJUST, EXPIRED_REMOVAL).
 * @param {string} id
 * @param {{ type: string, quantity?: number, targetQuantity?: number, note?: string }} payload
 */
export async function recordInventoryTransaction(id, payload) {
  const response = await apiClient.post(
    `/v1/inventory/${id}/transactions`,
    payload
  );
  return response.data.data;
}

/**
 * Fetches paginated transaction history for an inventory record.
 * @param {string} id
 * @param {{ page?: number, limit?: number }} [params]
 * @param {{ signal?: AbortSignal }} [options]
 */
export async function fetchInventoryTransactions(
  id,
  { page = 1, limit = 10 } = {},
  { signal } = {}
) {
  const response = await apiClient.get(`/v1/inventory/${id}/transactions`, {
    params: { page, limit },
    signal,
  });
  return response.data.data;
}
