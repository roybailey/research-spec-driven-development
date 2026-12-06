import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AmountFrequency,
  BudgetManager,
  DuplicateBudgetError,
  getCategoryTotal,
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
    categories: [{ kind: 'leaf', name: 'Essentials', amount, frequency: 'monthly', tags: [] }],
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
  assert.deepEqual(secondManager.read('Household'), {
    ...household,
    categories: household.categories.map((category) => ({ ...category, enabled: true })),
  });
  assert.deepEqual(secondManager.read('Travel'), {
    ...travel,
    categories: travel.categories.map((category) => ({ ...category, enabled: true })),
  });
  assert.equal(
    storage.getItem('budget-management:Household'),
    JSON.stringify(household),
  );
});

test('reads legacy leaves as monthly amounts without rewriting stored data', () => {
  const storage = new MemoryStorage();
  const legacyBudget = {
    name: 'Legacy',
    categories: [
      {
        kind: 'aggregate',
        name: 'Housing',
        children: [{ kind: 'leaf', name: 'Rent', amount: 1200 }],
      },
    ],
  };
  const key = 'budget-management:Legacy';
  const serializedLegacyBudget = JSON.stringify(legacyBudget);
  storage.setItem(key, serializedLegacyBudget);
  const adapter = new LocalStorageBudgetStorage(storage);

  const budget = adapter.get('Legacy');

  assert.equal(budget.categories[0].enabled, true);
  assert.equal(budget.categories[0].children[0].enabled, true);
  assert.equal(budget.categories[0].children[0].frequency, AmountFrequency.Monthly);
  assert.deepEqual(budget.categories[0].tags, []);
  assert.deepEqual(budget.categories[0].children[0].tags, []);
  assert.equal(
    getCategoryTotal(budget.categories[0], AmountFrequency.Yearly),
    14400,
  );
  assert.equal(storage.getItem(key), serializedLegacyBudget);
});

test('preserves explicit disabled values through local-storage read and update', () => {
  const storage = new MemoryStorage();
  const storedBudget = {
    name: 'Enabled states',
    categories: [
      {
        kind: 'aggregate',
        name: 'Housing',
        enabled: false,
        children: [
          { kind: 'leaf', name: 'Rent', amount: 1200, frequency: 'monthly', enabled: false },
          { kind: 'leaf', name: 'Utilities', amount: 100, frequency: 'monthly' },
        ],
      },
    ],
  };
  const key = 'budget-management:Enabled states';
  const serializedBudget = JSON.stringify(storedBudget);
  storage.setItem(key, serializedBudget);
  const manager = new BudgetManager(new LocalStorageBudgetStorage(storage));
  const loadedBudget = manager.read('Enabled states');

  assert.equal(loadedBudget.categories[0].enabled, false);
  assert.equal(loadedBudget.categories[0].children[0].enabled, false);
  assert.equal(loadedBudget.categories[0].children[1].enabled, true);
  assert.equal(storage.getItem(key), serializedBudget);

  assert.equal(manager.update('Enabled states', loadedBudget.categories), true);
  const savedBudget = JSON.parse(storage.getItem(key));
  assert.equal(savedBudget.categories[0].enabled, false);
  assert.equal(savedBudget.categories[0].children[0].enabled, false);
  assert.equal(savedBudget.categories[0].children[1].enabled, true);
});

test('preserves stored category tags and defaults omitted tags recursively', () => {
  const storage = new MemoryStorage();
  storage.setItem('budget-management:Tagged', JSON.stringify({
    name: 'Tagged',
    categories: [
      {
        kind: 'aggregate',
        name: 'Housing',
        tags: ['needs'],
        children: [
          { kind: 'leaf', name: 'Rent', amount: 1200, tags: ['fixed'] },
          { kind: 'leaf', name: 'Utilities', amount: 100 },
        ],
      },
    ],
  }));

  const budget = new LocalStorageBudgetStorage(storage).get('Tagged');

  assert.deepEqual(budget.categories[0].tags, ['needs']);
  assert.deepEqual(budget.categories[0].children[0].tags, ['fixed']);
  assert.deepEqual(budget.categories[0].children[1].tags, []);
});

test('rejects unsupported frequencies in stored leaves', () => {
  const storage = new MemoryStorage();
  storage.setItem('budget-management:Unsupported', JSON.stringify({
    name: 'Unsupported',
    categories: [{ kind: 'leaf', name: 'Rent', amount: 1200, frequency: 'weekly' }],
  }));
  const adapter = new LocalStorageBudgetStorage(storage);

  assert.throws(
    () => adapter.get('Unsupported'),
    { name: 'TypeError', message: /unsupported amount frequency "weekly"/i },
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
      { kind: 'leaf', name: 'Essentials', amount: 2400, frequency: 'monthly' },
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