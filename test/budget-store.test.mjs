import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BudgetManager,
  DuplicateBudgetError,
  InMemoryBudgetStorage,
} from '../dist/index.js';

function makeBudget(name, amount) {
  return {
    name,
    categories: [{ kind: 'leaf', name: 'Essentials', amount, frequency: 'monthly' }],
  };
}

test('creates and retrieves multiple budgets by name', () => {
  const manager = new BudgetManager(new InMemoryBudgetStorage());
  const household = makeBudget('Household', 2000);
  const travel = makeBudget('Travel', 500);

  manager.create(household);
  manager.create(travel);

  assert.deepEqual(manager.read('Household'), household);
  assert.deepEqual(manager.read('Travel'), travel);
});

test('rejects duplicate names without overwriting the existing budget', () => {
  const manager = new BudgetManager(new InMemoryBudgetStorage());
  const existing = makeBudget('Household', 2000);

  manager.create(existing);

  assert.throws(
    () => manager.create(makeBudget('Household', 3000)),
    DuplicateBudgetError,
  );
  assert.deepEqual(manager.read('Household'), existing);
});

test('updates and deletes existing budgets by name', () => {
  const manager = new BudgetManager(new InMemoryBudgetStorage());
  manager.create(makeBudget('Household', 2000));
  const updatedCategories = [
    { kind: 'leaf', name: 'Essentials', amount: 2400, frequency: 'monthly' },
  ];

  assert.equal(manager.update('Household', updatedCategories), true);
  assert.deepEqual(manager.read('Household'), {
    name: 'Household',
    categories: updatedCategories,
  });
  assert.equal(manager.delete('Household'), true);
  assert.equal(manager.read('Household'), undefined);
});

test('reports absent budgets without throwing', () => {
  const manager = new BudgetManager(new InMemoryBudgetStorage());

  assert.equal(manager.read('Missing'), undefined);
  assert.equal(manager.update('Missing', []), false);
  assert.equal(manager.delete('Missing'), false);
});