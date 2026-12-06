# AgentClinic

## Input from stakeholders

- Mary in engineering wants a reliable site with a popular stack based on TypeScript, giving agents and staff a dashboard for easy access.
- Susan in product has a set of features about agents and their ailments, therapies, and booking appointments.
- Steve in marketing wants an attractive site that works well with a modern browser.

## Budget data model

This TypeScript ESM package models multiple named budgets with recursively nested categories. It has no Node.js-only APIs in its shared model or CRUD layer and can be used in modern browsers and Node.js 20.19 or later. Each amount-bearing leaf has one authoritative amount with an `AmountFrequency` of `monthly` or `yearly`.

A category is either an amount-bearing leaf or an aggregate with children. Aggregate totals are calculated from descendant leaves and are never stored independently:

```ts
import { AmountFrequency, getCategoryTotal, type BudgetAggregate } from './dist/index.js';

const housing: BudgetAggregate = {
  kind: 'aggregate',
  name: 'Housing',
  children: [
    { kind: 'leaf', name: 'Rent', amount: 1800, frequency: AmountFrequency.Monthly },
    {
      kind: 'aggregate',
      name: 'Utilities',
      children: [{ kind: 'leaf', name: 'Electricity', amount: 90, frequency: AmountFrequency.Monthly }],
    },
  ],
};

const housingTotal = getCategoryTotal(housing); // 1890
const annualHousingTotal = getCategoryTotal(housing, AmountFrequency.Yearly); // 22680
```

`getCategoryTotal` normalizes descendant amounts to the requested frequency before summing. The requested frequency defaults to monthly, and conversions are not rounded; format values for display as needed.

Leaves and aggregates accept an optional `enabled` flag. An omitted flag is treated as enabled; setting it to `false` makes that category total zero, and a disabled aggregate excludes its entire subtree without changing descendant flags.

## Budget scenario comparison

Use `BudgetPlanner` to compare named budget options. `compare()` returns budget names in input order and one row for every category path in the union of those budgets. Each row has an ordered array of category-name path segments, monthly and yearly total arrays aligned with the budget names, and category metadata aligned with the same budgets. Present category metadata includes the node's enabled value and tags; leaf metadata also includes its configured frequency, aggregate metadata identifies derived totals, and missing metadata identifies zero-filled paths. Rows are sorted lexicographically by path segments.

```ts
import { AmountFrequency, BudgetPlanner, type Budget } from './dist/index.js';

const current: Budget = {
  name: 'Current',
  categories: [
    {
      kind: 'aggregate',
      name: 'Housing',
      children: [{ kind: 'leaf', name: 'Rent', amount: 1500, frequency: AmountFrequency.Monthly }],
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
        { kind: 'leaf', name: 'Rent', amount: 1900, frequency: AmountFrequency.Monthly },
        { kind: 'leaf', name: 'Utilities', amount: 100, frequency: AmountFrequency.Monthly },
      ],
    },
  ],
};

const comparison = new BudgetPlanner([current, move]).compare();
// comparison.budgetNames: ['Current', 'Move']
// comparison.rows includes:
// {
//   path: ['Housing'],
//   monthlyTotals: [1500, 2000],
//   yearlyTotals: [18000, 24000],
//   categoryMetadata: [
//     { kind: 'aggregate', enabled: true, tags: [] },
//     { kind: 'aggregate', enabled: true, tags: [] },
//   ],
// }
// {
//   path: ['Housing', 'Utilities'],
//   monthlyTotals: [0, 100],
//   yearlyTotals: [0, 1200],
//   categoryMetadata: [
//     { kind: 'missing' },
//     {
//       kind: 'leaf',
//       frequency: AmountFrequency.Monthly,
//       enabled: true,
//       tags: [],
//     },
//   ],
// }
```

Category names are matched as path segments, so names containing `/` remain unambiguous. Repeated names are allowed in different branches, but budget names and sibling category names must be unique. `compare()` validates the current budget data on every call and throws `InvalidBudgetPlannerError` when names make an option or category path ambiguous. The static showcase compares each budget’s monthly values to the first budget’s monthly values and yearly values to the first budget’s yearly values.

Leaves and aggregates may include optional tag arrays, such as `tags: ['housing']`. The comparison's `tagTotals` is sorted by tag name and provides monthly and yearly total arrays aligned with `budgetNames`. Within a category branch, the highest category carrying a tag contributes its full normalized total; repeats on descendants are ignored, while the same tag on separate branches contributes once per branch. Only enabled amounts contribute: disabled categories and descendants beneath disabled aggregates contribute zero, but each tag name remains in the summary even if all its amounts are disabled. Budgets without a tag receive zero totals. Local-storage reads normalize omitted tags to empty arrays in memory without rewriting saved data.

## Budget CRUD and storage

Create a `BudgetManager` with a storage adapter. Budget names are unique identifiers; creating a duplicate throws `DuplicateBudgetError`. `read` returns `undefined` for an unknown name, while `update` and `delete` return `false`. Updating replaces the category list without changing the budget name.

```ts
import {
  AmountFrequency,
  BudgetManager,
  InMemoryBudgetStorage,
  type Budget,
} from './dist/index.js';

const manager = new BudgetManager(new InMemoryBudgetStorage());
const monthly: Budget = {
  name: 'Monthly',
  categories: [{ kind: 'leaf', name: 'Housing', amount: 1890, frequency: AmountFrequency.Monthly }],
};

manager.create(monthly);
const saved = manager.read('Monthly');
manager.update('Monthly', [
  { kind: 'leaf', name: 'Food', amount: 600, frequency: AmountFrequency.Monthly },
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

When reading saved budgets, a leaf with no frequency is normalized to monthly, and categories with no `enabled` value are normalized to enabled, in memory for compatibility with older records. Reads do not rewrite stored entries. A later write of a read-and-updated budget preserves explicit disabled values. A present frequency other than monthly or yearly is rejected with a `TypeError` rather than interpreted as a supported period.

## Build and tests

Install dependencies, then compile the ESM output and run the Node.js built-in test suite:

```sh
npm install
npm run build
npm test
```

The tests run against compiled output and cover recursive totals, CRUD behavior, and both storage adapters.

## Static Astro showcase

The Astro site in `site/` demonstrates a planner comparison using a React table with server-rendered initial HTML and browser hydration. Each budget heading groups Monthly and Yearly columns. For amount-bearing leaves, the configured period uses the baseline comparison colors (red for higher, green for lower, and black for equal), while the derived period is grey; aggregate totals use comparison colors for both periods. Missing category paths appear as zero. Each present budget/category node has its own accessible enabled checkbox and displays its tags; toggles recalculate category and tag totals without changing other budgets. Disabling an aggregate suppresses its subtree while preserving each descendant's own checkbox state. Changes are temporary and reloading restores the example defaults. Run the development server or create a production build with:

```sh
npm run site:dev
npm run site:build
npm run site:validate
```

The site scripts build the TypeScript package first so the site can reuse the public API from `dist/index.js`. The production site is written to `site/dist/`; `site:validate` also checks the generated comparison and tag legend.

The initial three-budget example is editable in `site/src/data/budget-examples.ts` as a typed `BudgetExample`. Each leaf stores one amount and an `AmountFrequency.Monthly` or `AmountFrequency.Yearly` value; the planner derives the other period. Optional tags on leaves and aggregates appear beside their category nodes and are summarized in the tag legend. To add or change a template, edit this data file. To add another static page, export another example from that file, then create an explicit Astro page under `site/src/pages/` that compares its budgets and passes the result to the shared page component:

```astro
---
import { BudgetPlanner } from '../../../dist/index.js';
import ExamplePage from '../components/ExamplePage.astro';
import { movingBudgetExample } from '../data/budget-examples.js';

const comparison = new BudgetPlanner(movingBudgetExample.budgets).compare();
---

<ExamplePage example={movingBudgetExample} comparison={comparison} />
```

For example, saving this as `site/src/pages/moving.astro` generates a static `/moving/` page. `ExamplePage.astro` supplies the shared composition and hydrates `BudgetComparison.tsx` with the selected example's budgets and server-rendered comparison; toggle state remains in the current page session only.
