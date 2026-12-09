import apiClient from './apiClient.js';

/**
 * Fetches paginated, filtered inventory items owned by the authenticated user.
 * @param {{
 *   page?: number,
 *   limit?: number,
 *   search?: string,
 *   location?: string,
 *   category?: string,
 *   tags?: string[] | string,
 *   alert?: string,
 *   preset?: string,
 *   sort?: string,
 * }} [params]
 * @param {{ signal?: AbortSignal }} [options]
 */
export async function fetchInventoryItems(
  {
    page = 1,
    limit = 10,
    search = '',
    location = '',
    category = '',
    tags = [],
    alert = '',
    preset = '',
    sort = '',
  } = {},
  { signal } = {}
) {
  const queryParams = { page, limit };

  if (typeof search === 'string' && search.trim()) {
    queryParams.search = search.trim();
  }
  if (typeof location === 'string' && location.trim()) {
    queryParams.location = location.trim();
  }
  if (typeof category === 'string' && category.trim()) {
    queryParams.category = category.trim();
  }
  if (Array.isArray(tags) && tags.length > 0) {
    queryParams.tags = tags.join(',');
  } else if (typeof tags === 'string' && tags.trim()) {
    queryParams.tags = tags.trim();
  }
  if (typeof alert === 'string' && alert.trim()) {
    queryParams.alert = alert.trim();
  }
  if (typeof preset === 'string' && preset.trim()) {
    queryParams.preset = preset.trim();
  }
  if (typeof sort === 'string' && sort.trim()) {
    queryParams.sort = sort.trim();
  }

  const response = await apiClient.get('/v1/inventory', {
    params: queryParams,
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
