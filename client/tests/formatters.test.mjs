import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatCurrency,
  formatDisplayDate,
  formatDateTime,
} from '../src/utils/formatters.js';
import { INVENTORY_PRESET_OPTIONS } from '../src/features/inventory/constants.js';

test('formatCurrency formats INR with en-IN Indian digit grouping', () => {
  assert.equal(formatCurrency(150000), '₹1,50,000.00');
  assert.equal(formatCurrency(1000000), '₹10,00,000.00');
  assert.equal(formatCurrency(150), '₹150.00');
});

test('formatCurrency formats zero and decimal values accurately', () => {
  assert.equal(formatCurrency(0), '₹0.00');
  assert.equal(formatCurrency('0'), '₹0.00');
  assert.equal(formatCurrency(45.5), '₹45.50');
  assert.equal(formatCurrency(1234.56), '₹1,234.56');
  assert.equal(formatCurrency('99.9'), '₹99.90');
});

test('formatCurrency handles null, undefined, blank, and non-numeric values safely', () => {
  assert.equal(formatCurrency(null), '₹0.00');
  assert.equal(formatCurrency(undefined), '₹0.00');
  assert.equal(formatCurrency(''), '₹0.00');
  assert.equal(formatCurrency('not-a-number'), '₹0.00');
  assert.equal(formatCurrency(Number.NaN), '₹0.00');
});

test('inventory preset descriptions use INR symbol and no USD symbol', () => {
  for (const preset of INVENTORY_PRESET_OPTIONS) {
    assert.equal(preset.description.includes('$'), false);
  }
  const highValue = INVENTORY_PRESET_OPTIONS.find(
    (p) => p.value === 'highValuePerishables'
  );
  assert.ok(highValue.description.includes('₹150'));
});

test('formatDisplayDate and formatDateTime format valid dates in en-IN and handle invalid inputs', () => {
  const sample = new Date('2026-12-09T11:30:00.000Z');
  const displayDate = formatDisplayDate(sample);
  const dateTime = formatDateTime(sample);

  assert.ok(displayDate.includes('2026'));
  assert.ok(displayDate.includes('Dec'));
  assert.ok(dateTime.includes('2026'));
  assert.ok(dateTime.includes('Dec'));

  assert.equal(formatDisplayDate('invalid-date'), '—');
  assert.equal(formatDateTime(null), '—');
  assert.equal(formatDateTime(''), '—');
  assert.equal(formatDateTime('not-a-date'), '—');
});
