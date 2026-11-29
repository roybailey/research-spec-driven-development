import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BudgetManager,
  DuplicateBudgetError,
  LocalStorageBudgetStorage,
} from '../dist/index.js';

class MemoryStorage {
  items = new Map();

  getItem(key) {
    return this.items.get(String(key)) ?? null;
  }

  setItem(key, value) {
    this.items.set(String(key), String(value));
  }

  removeItem(key) {
    this.items.delete(String(key));
  }
}

function makeBudget(name, amount) {
  return {
    name,
    categories: [{ kind: 'leaf', name: 'Essentials', amount }],
  };
}

test('persists namespaced budgets across adapter instances', () => {
  const storage = new MemoryStorage();
  const firstManager = new BudgetManager(new LocalStorageBudgetStorage(storage));
  const household = makeBudget('Household', 2000);
  const travel = makeBudget('Travel', 500);

  firstManager.create(household);
  firstManager.create(travel);

  const secondManager = new BudgetManager(new LocalStorageBudgetStorage(storage));
  assert.deepEqual(secondManager.read('Household'), household);
  assert.deepEqual(secondManager.read('Travel'), travel);
  assert.equal(
    storage.getItem('budget-management:Household'),
    JSON.stringify(household),
  );
});

test('provides CRUD behavior matching the in-memory adapter', () => {
  const manager = new BudgetManager(new LocalStorageBudgetStorage(new MemoryStorage()));
  manager.create(makeBudget('Household', 2000));

  assert.throws(
    () => manager.create(makeBudget('Household', 3000)),
    DuplicateBudgetError,
  );
  assert.equal(
    manager.update('Household', [
      { kind: 'leaf', name: 'Essentials', amount: 2400 },
    ]),
    true,
  );
  assert.equal(manager.read('Household').categories[0].amount, 2400);
  assert.equal(manager.delete('Household'), true);
  assert.equal(manager.read('Household'), undefined);
  assert.equal(manager.update('Missing', []), false);
  assert.equal(manager.delete('Missing'), false);
});

test('surfaces storage, malformed JSON, and serialization errors', () => {
  const malformedStorage = new MemoryStorage();
  malformedStorage.setItem('budget-management:Broken', '{');
  const malformedAdapter = new LocalStorageBudgetStorage(malformedStorage);
  assert.throws(() => malformedAdapter.get('Broken'), SyntaxError);

  const readError = new Error('storage read failed');
  const failingReadStorage = {
    getItem() {
      throw readError;
    },
    setItem() {},
    removeItem() {},
  };
  assert.throws(
    () => new LocalStorageBudgetStorage(failingReadStorage).get('Budget'),
    (error) => error === readError,
  );

  const writeError = new Error('storage write failed');
  const failingWriteStorage = new MemoryStorage();
  failingWriteStorage.setItem = () => {
    throw writeError;
  };
  const manager = new BudgetManager(
    new LocalStorageBudgetStorage(failingWriteStorage),
  );
  assert.throws(() => manager.create(makeBudget('Budget', 100)), (error) => {
    return error === writeError;
  });

  const circularBudget = makeBudget('Circular', 100);
  circularBudget.self = circularBudget;
  const serializationManager = new BudgetManager(
    new LocalStorageBudgetStorage(new MemoryStorage()),
  );
  assert.throws(() => serializationManager.create(circularBudget), TypeError);
});