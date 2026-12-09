import apiClient from './apiClient.js';

/**
 * Registers a new user account.
 * @param {{ name: string, email: string, password: string }} credentials
 */
export async function registerUser(credentials) {
  const response = await apiClient.post('/v1/auth/register', credentials);
  return response.data.data;
}

/**
 * Authenticates an existing user.
 * @param {{ email: string, password: string }} credentials
 */
export async function loginUser(credentials) {
  const response = await apiClient.post('/v1/auth/login', credentials);
  return response.data.data;
}

/**
 * Fetches the currently authenticated user's safe profile using the stored Bearer token.
 */
export async function fetchCurrentUser() {
  const response = await apiClient.get('/v1/auth/me');
  return response.data.data;
}
