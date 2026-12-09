import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getPaginationMeta } from '../src/utils/pagination.js';

test('getPaginationMeta computes safe page counts and singular/plural labels', () => {
  const single = getPaginationMeta({
    page: 1,
    totalPages: 0,
    totalItems: 1,
    singularLabel: 'record',
    pluralLabel: 'records',
    suffixText: 'matching',
  });

  assert.equal(single.safePage, 1);
  assert.equal(single.safeTotalPages, 1);
  assert.equal(single.safeTotalItems, 1);
  assert.equal(single.itemLabel, 'record');
  assert.equal(single.suffix, 'matching');

  const multi = getPaginationMeta({
    page: 2,
    totalPages: 4,
    totalItems: 35,
    singularLabel: 'alert',
    pluralLabel: 'alerts',
    suffixText: 'total',
  });

  assert.equal(multi.safePage, 2);
  assert.equal(multi.safeTotalPages, 4);
  assert.equal(multi.safeTotalItems, 35);
  assert.equal(multi.itemLabel, 'alerts');
  assert.equal(multi.suffix, 'total');
});

test('GroceryCataloguePage, InventoryPage, and AlertsPage all use shared PaginationBar', () => {
  const pages = [
    new URL('../src/pages/GroceryCataloguePage.jsx', import.meta.url),
    new URL('../src/pages/InventoryPage.jsx', import.meta.url),
    new URL('../src/pages/AlertsPage.jsx', import.meta.url),
  ];

  for (const pageUrl of pages) {
    const content = readFileSync(pageUrl, 'utf8');
    assert.ok(content.includes('PaginationBar'), `${pageUrl.pathname} should use PaginationBar`);
  }
});
