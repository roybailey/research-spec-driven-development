# Tasks

## 1. Category model and storage compatibility

- [x] 1.1 Add optional enabled state to leaves and aggregates, make direct category totals return zero for disabled nodes, and cover disabled leaves, aggregates, and nested descendants with model tests; verify with `npm test`.
- [x] 1.2 Default missing enabled values to true during recursive local-storage reads, preserve explicit false without rewriting records on read, add legacy and round-trip storage tests, and document the model/storage behavior in `README.md`; verify with `npm test`.

## 2. Planner comparison totals

- [x] 2.1 Extend present-category metadata with node-local enabled state and tags, carry effective ancestor state through planner traversal, and test that disabled nodes retain rows with zero totals while descendants preserve their own flags; verify with `npm test`.
- [x] 2.2 Recalculate branch-aware tag totals from enabled contributions while retaining disabled-only tag names, test mixed enabled/disabled branches and both frequencies, and document the comparison behavior in `README.md`; verify with `npm test`.

## 3. Interactive comparison showcase

- [x] 3.1 Pass the static budgets into the React comparison and hydrate it while retaining server-rendered initial output; verify with `npm run site:build`.
- [x] 3.2 Add immutable per-budget/path toggle updates and recompute comparisons with `BudgetPlanner`; verify that category totals, comparison colors, and tag totals update while a disabled parent preserves descendant settings.
- [x] 3.3 Render accessible enabled controls and node-specific tags in each budget group, update site validation and `README.md` for hydration and reload-reset behavior, and verify with `npm test` and `npm run site:validate`.