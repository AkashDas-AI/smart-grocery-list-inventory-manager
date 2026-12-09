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

const inDateFormatter = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

const inDateTimeFormatter = new Intl.DateTimeFormat('en-IN', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

/**
 * Formats a date using the en-IN locale (e.g., "Wed, 9 Dec 2026").
 * Returns '—' when the input cannot be parsed as a valid Date.
 * @param {Date|string|number} [dateInput]
 * @returns {string}
 */
export function formatDisplayDate(dateInput = new Date()) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return inDateFormatter.format(date);
}

/**
 * Formats a timestamp with date and time using the en-IN locale.
 * Returns '—' for null, undefined, blank, or invalid inputs.
 * @param {Date|string|number|null|undefined} dateInput
 * @returns {string}
 */
export function formatDateTime(dateInput) {
  if (!dateInput) {
    return '—';
  }
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(date.getTime())) {
    return '—';
  }
  return inDateTimeFormatter.format(date);
}
