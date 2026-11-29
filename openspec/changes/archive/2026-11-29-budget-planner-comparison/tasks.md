# Tasks

## 1. Comparison API and category totals

- [x] 1.1 Add `BudgetPlanner` and public comparison result types in `src/budget-planner.ts`, export them from `src/index.ts`, and recursively collect each category path and its total for a single budget; add Node tests for leaf totals, aggregate totals through at least four levels, and structured path segments, then verify `npm test` passes.
- [x] 1.2 Extend comparisons across multiple budgets by aligning the union of category paths, reporting zero for missing paths, preserving budget input order, and sorting rows by path; add Node tests for matching categories, missing categories, same-named categories in separate branches, names containing separators, and stable ordering, then verify `npm test` passes.

## 2. Ambiguous input validation

- [x] 2.1 Add `InvalidBudgetPlannerError` and reject duplicate budget names or duplicate sibling category names before returning a comparison; add Node tests for each rejection, valid repeated names under different parents, and invalid mutations after planner construction, then verify `npm test` passes.

## 3. Usage documentation

- [x] 3.1 Document `BudgetPlanner` construction, comparison result shape, path matching, missing-category zeroes, and validation errors in `README.md`; verify the documented usage matches the exported TypeScript API and `npm run build` succeeds.