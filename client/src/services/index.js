/**
 * Frontend API service layer entry point.
 * Feature-specific API modules (auth, grocery, inventory, shopping-list, alerts)
 * will be added alongside `apiClient` in Phases 5–9.
 */
export { apiClient, normalizeApiError } from './apiClient';
