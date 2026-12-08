/**
 * Formats a numeric amount as USD currency (e.g., $4.50).
 * @param {number|string} amount
 * @returns {string}
 */
export function formatCurrency(amount) {
  const numericValue = Number(amount);
  if (Number.isNaN(numericValue)) return '$0.00';
  return `$${numericValue.toFixed(2)}`;
}
