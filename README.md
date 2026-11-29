# AgentClinic

## Input from stakeholders

- Mary in engineering wants a reliable site with a popular stack based on TypeScript, giving agents and staff a dashboard for easy access.
- Susan in product has a set of features about agents and their ailments, therapies, and booking appointments.
- Steve in marketing wants an attractive site that works well with a modern browser.

## Budget data model

This TypeScript ESM package models multiple named budgets with recursively nested categories. It has no Node.js-only APIs in its shared model or CRUD layer and can be used in modern browsers and Node.js 20.19 or later.

A category is either an amount-bearing leaf or an aggregate with children. Aggregate totals are calculated from descendant leaves and are never stored independently:

```ts
import { getCategoryTotal, type BudgetAggregate } from './dist/index.js';

const housing: BudgetAggregate = {
  kind: 'aggregate',
  name: 'Housing',
  children: [
    { kind: 'leaf', name: 'Rent', amount: 1800 },
    {
      kind: 'aggregate',
      name: 'Utilities',
      children: [{ kind: 'leaf', name: 'Electricity', amount: 90 }],
    },
  ],
};

const housingTotal = getCategoryTotal(housing); // 1890
```

## Budget CRUD and storage

Create a `BudgetManager` with a storage adapter. Budget names are unique identifiers; creating a duplicate throws `DuplicateBudgetError`. `read` returns `undefined` for an unknown name, while `update` and `delete` return `false`. Updating replaces the category list without changing the budget name.

```ts
import {
  BudgetManager,
  InMemoryBudgetStorage,
  type Budget,
} from './dist/index.js';

const manager = new BudgetManager(new InMemoryBudgetStorage());
const monthly: Budget = {
  name: 'Monthly',
  categories: [{ kind: 'leaf', name: 'Housing', amount: 1890 }],
};

manager.create(monthly);
const saved = manager.read('Monthly');
manager.update('Monthly', [
  { kind: 'leaf', name: 'Food', amount: 600 },
]);
manager.delete('Monthly');
```

`InMemoryBudgetStorage` is runtime-neutral and suitable for Node.js use, but is not durable after the process ends. In a browser, inject `window.localStorage` into `LocalStorageBudgetStorage` to persist each named budget as a namespaced JSON entry:

```ts
import { BudgetManager, LocalStorageBudgetStorage } from './dist/index.js';

const browserBudgets = new BudgetManager(
  new LocalStorageBudgetStorage(window.localStorage),
);
```

The local-storage adapter accepts a `Storage`-compatible object and does not access browser globals when imported. Storage failures, JSON parse errors, and serialization errors are surfaced to the caller. Node.js servers that need durable persistence can provide another implementation of the exported `BudgetStorage` interface.

## Build and tests

Install dependencies, then compile the ESM output and run the Node.js built-in test suite:

```sh
npm install
npm run build
npm test
```

The tests run against compiled output and cover recursive totals, CRUD behavior, and both storage adapters.
