import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { budgetCheck } from '../src/runtime/budget.js';

test('site/chai-live-docs.html stays ultra-lightweight under strict KB budget', () => {
  const res = budgetCheck(path.resolve('site/chai-live-docs.html'), {
    maxKb: 25,
    maxGzipKb: 8,
  });
  assert.equal(res.ok, true, `Budget exceeded: ${res.violations.join('; ')}`);
  assert.ok(res.stats.bytes > 0);
  assert.ok(res.stats.gzipBytes < res.stats.bytes);
});

test('budgetCheck flags oversized bundles cleanly', () => {
  const res = budgetCheck(path.resolve('site/chai-live-docs.html'), {
    maxKb: 0.1,
    maxGzipKb: 0.1,
  });
  assert.equal(res.ok, false);
  assert.equal(res.violations.length, 2);
});
