import assert from 'node:assert/strict';
import test from 'node:test';
import { getCategoryTotal } from '../dist/index.js';

test('amount-bearing leaves return their amount', () => {
  const rent = { kind: 'leaf', name: 'Rent', amount: 1250 };

  assert.equal(getCategoryTotal(rent), 1250);
});

test('aggregate totals include descendant leaves across four levels', () => {
  const levelFour = {
    kind: 'aggregate',
    name: 'Level 4',
    children: [
      { kind: 'leaf', name: 'Electricity', amount: 45 },
      { kind: 'leaf', name: 'Water', amount: 25 },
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