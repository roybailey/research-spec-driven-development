import assert from 'node:assert/strict';
import test from 'node:test';
import { BudgetPlanner } from '../dist/index.js';

test('comparison includes amount-bearing leaf totals', () => {
  const planner = new BudgetPlanner([
    {
      name: 'Monthly',
      categories: [{ kind: 'leaf', name: 'Food', amount: 500 }],
    },
  ]);

  assert.deepEqual(planner.compare(), {
    budgetNames: ['Monthly'],
    rows: [{ path: ['Food'], totals: [500] }],
  });
});

test('comparison records category totals through four nested levels', () => {
  const planner = new BudgetPlanner([
    {
      name: 'Monthly',
      categories: [
        {
          kind: 'aggregate',
          name: 'Housing',
          children: [
            {
              kind: 'aggregate',
              name: 'Utilities',
              children: [
                {
                  kind: 'aggregate',
                  name: 'Electricity',
                  children: [
                    { kind: 'leaf', name: 'Grid fee', amount: 75 },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ]);

  assert.deepEqual(planner.compare(), {
    budgetNames: ['Monthly'],
    rows: [
      { path: ['Housing'], totals: [75] },
      { path: ['Housing', 'Utilities'], totals: [75] },
      { path: ['Housing', 'Utilities', 'Electricity'], totals: [75] },
      {
        path: ['Housing', 'Utilities', 'Electricity', 'Grid fee'],
        totals: [75],
      },
    ],
  });
});

test('comparison aligns paths, fills missing totals with zero, and preserves budget order', () => {
  const planner = new BudgetPlanner([
    {
      name: 'Move',
      categories: [
        { kind: 'leaf', name: 'Food', amount: 400 },
        {
          kind: 'aggregate',
          name: 'Housing',
          children: [
            { kind: 'leaf', name: 'Rent', amount: 2000 },
            { kind: 'leaf', name: 'Utilities', amount: 100 },
          ],
        },
      ],
    },
    {
      name: 'Current',
      categories: [
        {
          kind: 'aggregate',
          name: 'Housing',
          children: [{ kind: 'leaf', name: 'Rent', amount: 1500 }],
        },
        { kind: 'leaf', name: 'Transport', amount: 80 },
      ],
    },
  ]);

  assert.deepEqual(planner.compare(), {
    budgetNames: ['Move', 'Current'],
    rows: [
      { path: ['Food'], totals: [400, 0] },
      { path: ['Housing'], totals: [2100, 1500] },
      { path: ['Housing', 'Rent'], totals: [2000, 1500] },
      { path: ['Housing', 'Utilities'], totals: [100, 0] },
      { path: ['Transport'], totals: [0, 80] },
    ],
  });
});

test('comparison keeps same-named categories in separate branches distinct', () => {
  const planner = new BudgetPlanner([
    {
      name: 'Monthly',
      categories: [
        {
          kind: 'aggregate',
          name: 'Home',
          children: [{ kind: 'leaf', name: 'Rent', amount: 1500 }],
        },
        {
          kind: 'aggregate',
          name: 'Car',
          children: [{ kind: 'leaf', name: 'Rent', amount: 250 }],
        },
      ],
    },
  ]);

  assert.deepEqual(planner.compare().rows, [
    { path: ['Car'], totals: [250] },
    { path: ['Car', 'Rent'], totals: [250] },
    { path: ['Home'], totals: [1500] },
    { path: ['Home', 'Rent'], totals: [1500] },
  ]);
});

test('comparison preserves separator characters inside structured path segments', () => {
  const planner = new BudgetPlanner([
    {
      name: 'Monthly',
      categories: [
        {
          kind: 'aggregate',
          name: 'A/B',
          children: [{ kind: 'leaf', name: 'C', amount: 1 }],
        },
        {
          kind: 'aggregate',
          name: 'A',
          children: [{ kind: 'leaf', name: 'B/C', amount: 2 }],
        },
      ],
    },
  ]);

  assert.deepEqual(planner.compare().rows, [
    { path: ['A'], totals: [2] },
    { path: ['A', 'B/C'], totals: [2] },
    { path: ['A/B'], totals: [1] },
    { path: ['A/B', 'C'], totals: [1] },
  ]);
});

test('comparison rejects duplicate budget names', () => {
  const planner = new BudgetPlanner([
    { name: 'Monthly', categories: [] },
    { name: 'Monthly', categories: [] },
  ]);

  assert.throws(() => planner.compare(), {
    name: 'InvalidBudgetPlannerError',
  });
});

test('comparison rejects duplicate sibling category names with their path', () => {
  const planner = new BudgetPlanner([
    {
      name: 'Monthly',
      categories: [
        {
          kind: 'aggregate',
          name: 'Housing',
          children: [
            { kind: 'leaf', name: 'Rent', amount: 1500 },
            { kind: 'leaf', name: 'Rent', amount: 2000 },
          ],
        },
      ],
    },
  ]);

  assert.throws(() => planner.compare(), {
    name: 'InvalidBudgetPlannerError',
    message: /Monthly.*Housing.*Rent/,
  });
});

test('comparison detects ambiguous category names added after construction', () => {
  const housing = {
    kind: 'aggregate',
    name: 'Housing',
    children: [{ kind: 'leaf', name: 'Rent', amount: 1500 }],
  };
  const planner = new BudgetPlanner([
    { name: 'Monthly', categories: [housing] },
  ]);

  housing.children.push({ kind: 'leaf', name: 'Rent', amount: 2000 });

  assert.throws(() => planner.compare(), {
    name: 'InvalidBudgetPlannerError',
  });
});