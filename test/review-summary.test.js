const assert = require('node:assert/strict');
const { test } = require('node:test');
const { combineReviewStats } = require('../backend/review-summary');

test('combines customer and demo ratings while preserving their separate counts', () => {
  assert.deepEqual(
    combineReviewStats({ average: 5, count: 1 }, { average: 3, count: 1 }),
    { rating: 4, count: 2, realCount: 1, demoCount: 1 }
  );
});

test('returns no rating when a listing has no reviews', () => {
  assert.deepEqual(
    combineReviewStats(null, null),
    { rating: null, count: 0, realCount: 0, demoCount: 0 }
  );
});
