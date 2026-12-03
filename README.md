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

## Budget scenario comparison

Use `BudgetPlanner` to compare named budget options. `compare()` returns budget names in input order and one row for every category path in the union of those budgets. Each row has an ordered array of category-name path segments and a totals array aligned with the budget names; missing paths have a total of zero. Rows are sorted lexicographically by path segments.

```ts
import { BudgetPlanner, type Budget } from './dist/index.js';

const current: Budget = {
  name: 'Current',
  categories: [
    {
      kind: 'aggregate',
      name: 'Housing',
      children: [{ kind: 'leaf', name: 'Rent', amount: 1500 }],
    },
  ],
};
const move: Budget = {
  name: 'Move',
  categories: [
    {
      kind: 'aggregate',
      name: 'Housing',
      children: [
        { kind: 'leaf', name: 'Rent', amount: 1900 },
        { kind: 'leaf', name: 'Utilities', amount: 100 },
      ],
    },
  ],
};

const comparison = new BudgetPlanner([current, move]).compare();
// comparison.budgetNames: ['Current', 'Move']
// comparison.rows includes:
// { path: ['Housing'], totals: [1500, 2000] }
// { path: ['Housing', 'Utilities'], totals: [0, 100] }
```

Category names are matched as path segments, so names containing `/` remain unambiguous. Repeated names are allowed in different branches, but budget names and sibling category names must be unique. `compare()` validates the current budget data on every call and throws `InvalidBudgetPlannerError` when names make an option or category path ambiguous.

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

## Static Astro showcase

The Astro site in `site/` demonstrates a planner comparison using a React table rendered to static HTML. It has no client-side controls or React hydration. Run the development server or create a production build with:

```sh
npm run site:dev
npm run site:build
```

Both scripts build the TypeScript package first so the site can reuse the public API from `dist/index.js`. The production site is written to `site/dist/`.

The initial three-budget example is editable in `site/src/data/budget-examples.ts` as a typed `BudgetExample`. To add another static page, export another example from that file, then create an explicit Astro page under `site/src/pages/` that compares its budgets and passes the result to the shared page component:

```astro
---
import { BudgetPlanner } from '../../../dist/index.js';
import ExamplePage from '../components/ExamplePage.astro';
import { movingBudgetExample } from '../data/budget-examples.js';

const comparison = new BudgetPlanner(movingBudgetExample.budgets).compare();
---

<ExamplePage example={movingBudgetExample} comparison={comparison} />
```

For example, saving this as `site/src/pages/moving.astro` generates a static `/moving/` page. `ExamplePage.astro` supplies the shared composition, while `BudgetComparison.tsx` renders the path-indented category totals without hydration.
