const TOKEN_STORAGE_KEY = 'smart_grocery_auth_token';

/**
 * Reads the JWT access token from sessionStorage.
 * Trade-off: limits persistence to the current browser tab session,
 * while still requiring XSS hygiene since JS can read sessionStorage.
 * @returns {string | null}
 */
export function getStoredToken() {
  try {
    return window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

/**
 * Persists the JWT access token in sessionStorage.
 * @param {string} token
 */
export function setStoredToken(token) {
  if (!token) return;
  try {
    window.sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch {
    // Ignore storage quota/availability errors gracefully
  }
}

/**
 * Removes the JWT access token from sessionStorage.
 */
export function clearStoredToken() {
  try {
    window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage errors gracefully
  }
}
