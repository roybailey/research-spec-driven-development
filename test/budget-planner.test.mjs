import assert from 'node:assert/strict';
import test from 'node:test';
import { BudgetPlanner } from '../dist/index.js';

test('comparison includes amount-bearing leaf totals', () => {
  const planner = new BudgetPlanner([
    {
      name: 'Monthly',
      categories: [{ kind: 'leaf', name: 'Food', amount: 500, frequency: 'monthly' }],
    },
  ]);

  assert.deepEqual(planner.compare(), {
    budgetNames: ['Monthly'],
    tagTotals: [],
    rows: [{
      path: ['Food'],
      monthlyTotals: [500],
      yearlyTotals: [6000],
      categoryMetadata: [{ kind: 'leaf', frequency: 'monthly' }],
    }],
  });
});

test('comparison returns normalized branch-aware tag totals aligned with budget order', () => {
  const categories = [
    {
      kind: 'aggregate',
      name: 'Housing',
      tags: ['core', 'core', 'needs'],
      children: [
        { kind: 'leaf', name: 'Rent', amount: 1000, frequency: 'monthly', tags: ['core', 'fixed'] },
        { kind: 'leaf', name: 'Insurance', amount: 1200, frequency: 'yearly', tags: ['annual', 'core'] },
      ],
    },
    {
      kind: 'aggregate',
      name: 'Transport',
      tags: ['core'],
      children: [
        { kind: 'leaf', name: 'Transit', amount: 50, frequency: 'monthly', tags: ['core'] },
      ],
    },
  ];
  const planner = new BudgetPlanner([
    { name: 'Mixed tags', categories },
    {
      name: 'No tags',
      categories: [{ kind: 'leaf', name: 'Food', amount: 300, frequency: 'monthly' }],
    },
  ]);

  const comparison = planner.compare();

  assert.deepEqual(comparison.budgetNames, ['Mixed tags', 'No tags']);
  assert.deepEqual(comparison.tagTotals, [
    { tag: 'annual', monthlyTotals: [100, 0], yearlyTotals: [1200, 0] },
    { tag: 'core', monthlyTotals: [1150, 0], yearlyTotals: [13800, 0] },
    { tag: 'fixed', monthlyTotals: [1000, 0], yearlyTotals: [12000, 0] },
    { tag: 'needs', monthlyTotals: [1100, 0], yearlyTotals: [13200, 0] },
  ]);
  assert.deepEqual(comparison.rows[0], {
    path: ['Food'],
    monthlyTotals: [0, 300],
    yearlyTotals: [0, 3600],
    categoryMetadata: [{ kind: 'missing' }, { kind: 'leaf', frequency: 'monthly' }],
  });
  assert.deepEqual(categories[0].tags, ['core', 'core', 'needs']);
});

test('comparison includes both periods and per-budget category metadata', () => {
  const planner = new BudgetPlanner([
    {
      name: 'Mixed',
      categories: [
        {
          kind: 'aggregate',
          name: 'Housing',
          children: [
            { kind: 'leaf', name: 'Monthly', amount: 100, frequency: 'monthly' },
            { kind: 'leaf', name: 'Yearly', amount: 1200, frequency: 'yearly' },
          ],
        },
      ],
    },
    {
      name: 'Yearly housing',
      categories: [
        { kind: 'leaf', name: 'Housing', amount: 1800, frequency: 'yearly' },
      ],
    },
  ]);

  assert.deepEqual(planner.compare().rows[0], {
    path: ['Housing'],
    monthlyTotals: [200, 150],
    yearlyTotals: [2400, 1800],
    categoryMetadata: [
      { kind: 'aggregate' },
      { kind: 'leaf', frequency: 'yearly' },
    ],
  });

  assert.deepEqual(planner.compare().rows[1], {
    path: ['Housing', 'Monthly'],
    monthlyTotals: [100, 0],
    yearlyTotals: [1200, 0],
    categoryMetadata: [
      { kind: 'leaf', frequency: 'monthly' },
      { kind: 'missing' },
    ],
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
                    { kind: 'leaf', name: 'Grid fee', amount: 75, frequency: 'monthly' },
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
    tagTotals: [],
    rows: [
      {
        path: ['Housing'],
        monthlyTotals: [75],
        yearlyTotals: [900],
        categoryMetadata: [{ kind: 'aggregate' }],
      },
      {
        path: ['Housing', 'Utilities'],
        monthlyTotals: [75],
        yearlyTotals: [900],
        categoryMetadata: [{ kind: 'aggregate' }],
      },
      {
        path: ['Housing', 'Utilities', 'Electricity'],
        monthlyTotals: [75],
        yearlyTotals: [900],
        categoryMetadata: [{ kind: 'aggregate' }],
      },
      {
        path: ['Housing', 'Utilities', 'Electricity', 'Grid fee'],
        monthlyTotals: [75],
        yearlyTotals: [900],
        categoryMetadata: [{ kind: 'leaf', frequency: 'monthly' }],
      },
    ],
  });
});

test('comparison aligns paths, fills missing totals with zero, and preserves budget order', () => {
  const planner = new BudgetPlanner([
    {
      name: 'Move',
      categories: [
        { kind: 'leaf', name: 'Food', amount: 400, frequency: 'monthly' },
        {
          kind: 'aggregate',
          name: 'Housing',
          children: [
            { kind: 'leaf', name: 'Rent', amount: 2000, frequency: 'monthly' },
            { kind: 'leaf', name: 'Utilities', amount: 100, frequency: 'monthly' },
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
          children: [{ kind: 'leaf', name: 'Rent', amount: 1500, frequency: 'monthly' }],
        },
        { kind: 'leaf', name: 'Transport', amount: 80, frequency: 'monthly' },
      ],
    },
  ]);

  assert.deepEqual(planner.compare(), {
    budgetNames: ['Move', 'Current'],
    tagTotals: [],
    rows: [
      {
        path: ['Food'],
        monthlyTotals: [400, 0],
        yearlyTotals: [4800, 0],
        categoryMetadata: [
          { kind: 'leaf', frequency: 'monthly' },
          { kind: 'missing' },
        ],
      },
      {
        path: ['Housing'],
        monthlyTotals: [2100, 1500],
        yearlyTotals: [25200, 18000],
        categoryMetadata: [{ kind: 'aggregate' }, { kind: 'aggregate' }],
      },
      {
        path: ['Housing', 'Rent'],
        monthlyTotals: [2000, 1500],
        yearlyTotals: [24000, 18000],
        categoryMetadata: [
          { kind: 'leaf', frequency: 'monthly' },
          { kind: 'leaf', frequency: 'monthly' },
        ],
      },
      {
        path: ['Housing', 'Utilities'],
        monthlyTotals: [100, 0],
        yearlyTotals: [1200, 0],
        categoryMetadata: [
          { kind: 'leaf', frequency: 'monthly' },
          { kind: 'missing' },
        ],
      },
      {
        path: ['Transport'],
        monthlyTotals: [0, 80],
        yearlyTotals: [0, 960],
        categoryMetadata: [
          { kind: 'missing' },
          { kind: 'leaf', frequency: 'monthly' },
        ],
      },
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
          children: [{ kind: 'leaf', name: 'Rent', amount: 1500, frequency: 'monthly' }],
        },
        {
          kind: 'aggregate',
          name: 'Car',
          children: [{ kind: 'leaf', name: 'Rent', amount: 250, frequency: 'monthly' }],
        },
      ],
    },
  ]);

  assert.deepEqual(planner.compare().rows, [
    {
      path: ['Car'],
      monthlyTotals: [250],
      yearlyTotals: [3000],
      categoryMetadata: [{ kind: 'aggregate' }],
    },
    {
      path: ['Car', 'Rent'],
      monthlyTotals: [250],
      yearlyTotals: [3000],
      categoryMetadata: [{ kind: 'leaf', frequency: 'monthly' }],
    },
    {
      path: ['Home'],
      monthlyTotals: [1500],
      yearlyTotals: [18000],
      categoryMetadata: [{ kind: 'aggregate' }],
    },
    {
      path: ['Home', 'Rent'],
      monthlyTotals: [1500],
      yearlyTotals: [18000],
      categoryMetadata: [{ kind: 'leaf', frequency: 'monthly' }],
    },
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
          children: [{ kind: 'leaf', name: 'C', amount: 1, frequency: 'monthly' }],
        },
        {
          kind: 'aggregate',
          name: 'A',
          children: [{ kind: 'leaf', name: 'B/C', amount: 2, frequency: 'monthly' }],
        },
      ],
    },
  ]);

  assert.deepEqual(planner.compare().rows, [
    {
      path: ['A'],
      monthlyTotals: [2],
      yearlyTotals: [24],
      categoryMetadata: [{ kind: 'aggregate' }],
    },
    {
      path: ['A', 'B/C'],
      monthlyTotals: [2],
      yearlyTotals: [24],
      categoryMetadata: [{ kind: 'leaf', frequency: 'monthly' }],
    },
    {
      path: ['A/B'],
      monthlyTotals: [1],
      yearlyTotals: [12],
      categoryMetadata: [{ kind: 'aggregate' }],
    },
    {
      path: ['A/B', 'C'],
      monthlyTotals: [1],
      yearlyTotals: [12],
      categoryMetadata: [{ kind: 'leaf', frequency: 'monthly' }],
    },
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
            { kind: 'leaf', name: 'Rent', amount: 1500, frequency: 'monthly' },
            { kind: 'leaf', name: 'Rent', amount: 2000, frequency: 'monthly' },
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
    children: [{ kind: 'leaf', name: 'Rent', amount: 1500, frequency: 'monthly' }],
  };
  const planner = new BudgetPlanner([
    { name: 'Monthly', categories: [housing] },
  ]);

  housing.children.push({ kind: 'leaf', name: 'Rent', amount: 2000, frequency: 'monthly' });

  assert.throws(() => planner.compare(), {
    name: 'InvalidBudgetPlannerError',
  });
});