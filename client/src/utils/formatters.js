const inrCurrencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formats a numeric amount as Indian Rupees (INR) using the en-IN locale (e.g., ₹1,50,000.00).
 * Safely falls back to ₹0.00 for null, undefined, blank, or non-numeric inputs.
 * @param {number|string|null|undefined} amount
 * @returns {string}
 */
export function formatCurrency(amount) {
  if (amount === null || amount === undefined || amount === '') {
    return inrCurrencyFormatter.format(0);
  }

  const numericValue = Number(amount);
  if (!Number.isFinite(numericValue)) {
    return inrCurrencyFormatter.format(0);
  }

  return inrCurrencyFormatter.format(numericValue);
}
