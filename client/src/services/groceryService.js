import apiClient from './apiClient.js';

/**
 * Fetches paginated grocery catalogue items from the backend API.
 * @param {{ page?: number, limit?: number, search?: string, category?: string }} [params]
 */
export async function fetchGroceryItems(
  { page = 1, limit = 10, search = '', category = '' } = {},
  { signal } = {}
) {
  const queryParams = { page, limit };

  if (search && search.trim()) {
    queryParams.search = search.trim();
  }
  if (category && category.trim()) {
    queryParams.category = category.trim();
  }

  const response = await apiClient.get('/v1/grocery-items', {
    params: queryParams,
    signal,
  });
  return response.data.data;
}

/**
 * Fetches a single grocery catalogue item by ID.
 * @param {string} id
 */
export async function fetchGroceryItemById(id) {
  const response = await apiClient.get(`/v1/grocery-items/${id}`);
  return response.data.data;
}

/**
 * Creates a new grocery catalogue item.
 * @param {Record<string, unknown>} payload
 */
export async function createGroceryItem(payload) {
  const response = await apiClient.post('/v1/grocery-items', payload);
  return response.data.data;
}

/**
 * Updates an existing grocery catalogue item.
 * @param {string} id
 * @param {Record<string, unknown>} payload
 */
export async function updateGroceryItem(id, payload) {
  const response = await apiClient.patch(`/v1/grocery-items/${id}`, payload);
  return response.data.data;
}

/**
 * Deletes a grocery catalogue item by ID.
 * @param {string} id
 */
export async function deleteGroceryItem(id) {
  const response = await apiClient.delete(`/v1/grocery-items/${id}`);
  return response.data.data;
}
