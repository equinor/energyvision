import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { distributeIntoRows } from './distributeIntoRows';

describe('distributeIntoRows', () => {
  it('returns no rows for an empty list', () => {
    assert.deepEqual(distributeIntoRows([], 3), []);
  });

  it('balances rows in descending order while preserving item order', () => {
    for (const maxColumns of [2, 3, 4]) {
      for (let count = 1; count <= 30; count++) {
        const items = Array.from({ length: count }, (_, index) => index);
        const rows = distributeIntoRows(items, maxColumns);
        const sizes = rows.map((row) => row.length);

        assert.deepEqual(rows.flat(), items);
        assert.ok(sizes.every((size) => size > 0 && size <= maxColumns));
        assert.ok(
          sizes.every((size, index) => index === 0 || sizes[index - 1] >= size),
        );
        assert.ok(sizes[0] - sizes[sizes.length - 1] <= 1);
        if (count > 1 && count >= rows.length * 2) {
          assert.ok(sizes[sizes.length - 1] > 1);
        }
      }
    }
  });

  it('handles cases where a single-item row is unavoidable', () => {
    assert.deepEqual(distributeIntoRows([1, 2, 3, 4, 5], 2), [
      [1, 2],
      [3, 4],
      [5],
    ]);
  });
});
