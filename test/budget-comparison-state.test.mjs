import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getComparisonState,
  updateBudgetComparison,
} from '../site/src/components/budget-state.mjs';

const budgets = [
  {
    name: 'Baseline',
    categories: [
      {
        kind: 'aggregate',
        name: 'Housing',
        tags: ['home'],
        children: [
          { kind: 'leaf', name: 'Rent', amount: 1000, frequency: 'monthly', tags: ['fixed'] },
          { kind: 'leaf', name: 'Utilities', amount: 200, frequency: 'monthly', tags: ['variable'] },
        ],
      },
    ],
  },
  {
    name: 'Alternative',
    categories: [
      {
        kind: 'aggregate',
        name: 'Housing',
        tags: ['home'],
        children: [
          { kind: 'leaf', name: 'Rent', amount: 1000, frequency: 'monthly', tags: ['fixed'] },
          { kind: 'leaf', name: 'Utilities', amount: 200, frequency: 'monthly', tags: ['variable'] },
        ],
      },
    ],
  },
];

test('budget category toggles immutably update one scenario and recompute totals', () => {
  const disabledParent = updateBudgetComparison(budgets, 1, ['Housing'], false);

  assert.notStrictEqual(disabledParent.budgets, budgets);
  assert.strictEqual(disabledParent.budgets[0], budgets[0]);
  assert.notStrictEqual(disabledParent.budgets[1], budgets[1]);
  assert.equal(budgets[1].categories[0].enabled, undefined);
  assert.deepEqual(
    disabledParent.comparison.rows.find(({ path }) => path.join('/') === 'Housing').monthlyTotals,
    [1200, 0],
  );
  assert.deepEqual(
    disabledParent.comparison.rows.find(({ path }) => path.join('/') === 'Housing').yearlyTotals,
    [14400, 0],
  );
  assert.deepEqual(
    disabledParent.comparison.tagTotals.find(({ tag }) => tag === 'home').monthlyTotals,
    [1200, 0],
  );
  assert.deepEqual(
    disabledParent.comparison.tagTotals.find(({ tag }) => tag === 'home').yearlyTotals,
    [14400, 0],
  );

  const disabledRent = updateBudgetComparison(
    disabledParent.budgets,
    1,
    ['Housing', 'Rent'],
    false,
  );
  const reEnabledParent = updateBudgetComparison(
    disabledRent.budgets,
    1,
    ['Housing'],
    true,
  );

  assert.equal(reEnabledParent.budgets[1].categories[0].children[0].enabled, false);
  assert.deepEqual(
    reEnabledParent.comparison.rows.find(({ path }) => path.join('/') === 'Housing').monthlyTotals,
    [1200, 200],
  );
  assert.deepEqual(
    reEnabledParent.comparison.rows.find(({ path }) => path.join('/') === 'Housing').yearlyTotals,
    [14400, 2400],
  );
  assert.deepEqual(
    reEnabledParent.comparison.rows.find(({ path }) => path.join('/') === 'Housing/Rent').monthlyTotals,
    [1000, 0],
  );
  assert.deepEqual(
    reEnabledParent.comparison.rows.find(({ path }) => path.join('/') === 'Housing/Rent').yearlyTotals,
    [12000, 0],
  );
  assert.deepEqual(
    reEnabledParent.comparison.tagTotals.find(({ tag }) => tag === 'fixed').monthlyTotals,
    [1000, 0],
  );
  assert.deepEqual(
    reEnabledParent.comparison.tagTotals.find(({ tag }) => tag === 'fixed').yearlyTotals,
    [12000, 0],
  );
  assert.equal(getComparisonState(0, 1000), 'lower');
  assert.equal(getComparisonState(200, 200), 'equal');
  assert.equal(getComparisonState(1500, 1000), 'higher');
});