import assert from 'node:assert/strict';
import test from 'node:test';
import { AmountFrequency, getCategoryTotal } from '../dist/index.js';

test('amount-bearing leaves return their amount', () => {
  const rent = { kind: 'leaf', name: 'Rent', amount: 1250, frequency: AmountFrequency.Monthly };

  assert.equal(getCategoryTotal(rent), 1250);
});

test('category tags do not change normalized leaf or aggregate totals', () => {
  const taggedAggregate = {
    kind: 'aggregate',
    name: 'Housing',
    tags: ['needs'],
    children: [
      {
        kind: 'leaf',
        name: 'Rent',
        amount: 1250,
        frequency: AmountFrequency.Monthly,
        tags: ['fixed'],
      },
    ],
  };

  assert.equal(getCategoryTotal(taggedAggregate), 1250);
  assert.equal(getCategoryTotal(taggedAggregate, AmountFrequency.Yearly), 15000);
});

test('category totals normalize monthly and yearly leaf amounts without rounding', () => {
  const monthly = { kind: 'leaf', name: 'Monthly', amount: 100, frequency: AmountFrequency.Monthly };
  const yearly = { kind: 'leaf', name: 'Yearly', amount: 100, frequency: AmountFrequency.Yearly };

  assert.equal(getCategoryTotal(monthly, AmountFrequency.Monthly), 100);
  assert.equal(getCategoryTotal(monthly, AmountFrequency.Yearly), 1200);
  assert.equal(getCategoryTotal(yearly, AmountFrequency.Yearly), 100);
  assert.equal(getCategoryTotal(yearly, AmountFrequency.Monthly), 100 / 12);
});

test('aggregate totals normalize mixed-frequency children to the requested period', () => {
  const mixed = {
    kind: 'aggregate',
    name: 'Mixed',
    children: [
      { kind: 'leaf', name: 'Monthly', amount: 100, frequency: AmountFrequency.Monthly },
      { kind: 'leaf', name: 'Yearly', amount: 1200, frequency: AmountFrequency.Yearly },
    ],
  };

  assert.equal(getCategoryTotal(mixed, AmountFrequency.Monthly), 200);
  assert.equal(getCategoryTotal(mixed, AmountFrequency.Yearly), 2400);
});

test('aggregate totals include descendant leaves across four levels', () => {
  const levelFour = {
    kind: 'aggregate',
    name: 'Level 4',
    children: [
      { kind: 'leaf', name: 'Electricity', amount: 45, frequency: AmountFrequency.Monthly },
      { kind: 'leaf', name: 'Water', amount: 25, frequency: AmountFrequency.Monthly },
    ],
  };
  const levelThree = {
    kind: 'aggregate',
    name: 'Level 3',
    children: [levelFour],
  };
  const levelTwo = {
    kind: 'aggregate',
    name: 'Level 2',
    children: [levelThree],
  };
  const levelOne = {
    kind: 'aggregate',
    name: 'Level 1',
    children: [levelTwo],
  };

  assert.equal(getCategoryTotal(levelFour), 70);
  assert.equal(getCategoryTotal(levelThree), 70);
  assert.equal(getCategoryTotal(levelTwo), 70);
  assert.equal(getCategoryTotal(levelOne), 70);
});

test('disabled leaves contribute zero in both normalized periods', () => {
  const disabled = {
    kind: 'leaf',
    name: 'Annual insurance',
    amount: 1200,
    frequency: AmountFrequency.Yearly,
    enabled: false,
  };

  assert.equal(getCategoryTotal(disabled, AmountFrequency.Monthly), 0);
  assert.equal(getCategoryTotal(disabled, AmountFrequency.Yearly), 0);
});

test('disabled aggregates gate descendants without changing their own enabled state', () => {
  const disabledLeaf = {
    kind: 'leaf',
    name: 'Water',
    amount: 25,
    frequency: AmountFrequency.Monthly,
    enabled: false,
  };
  const enabledLeaf = {
    kind: 'leaf',
    name: 'Electricity',
    amount: 45,
    frequency: AmountFrequency.Monthly,
  };
  const nestedAggregate = {
    kind: 'aggregate',
    name: 'Utilities',
    children: [enabledLeaf, disabledLeaf],
  };
  const disabledAggregate = {
    kind: 'aggregate',
    name: 'Housing',
    enabled: false,
    children: [nestedAggregate],
  };

  assert.equal(getCategoryTotal(disabledAggregate), 0);
  assert.equal(getCategoryTotal(disabledAggregate, AmountFrequency.Yearly), 0);
  assert.equal(getCategoryTotal(nestedAggregate), 45);
  assert.equal(getCategoryTotal(disabledLeaf), 0);

  const reEnabledAggregate = { ...disabledAggregate, enabled: true };
  assert.equal(getCategoryTotal(reEnabledAggregate), 45);
  assert.equal(disabledLeaf.enabled, false);
});