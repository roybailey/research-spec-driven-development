# Design

## Context

See `proposal.md` for the motivation. The existing `Budget` type contains a name and recursive categories, and `getCategoryTotal` derives totals for leaves and aggregates. Neither the category model nor budget storage currently validates sibling category names. The package is TypeScript ESM and keeps shared logic free of runtime-specific APIs.

## Goals / Non-Goals

**Goals:**
- Provide a read-only comparison view over the supplied budget options.
- Match categories by complete, ordered name paths and return stable, side-by-side results.
- Validate names before they can make comparison rows ambiguous.

**Non-Goals:**
- Add editing, persistence, or lifecycle operations for planner instances.
- Change the existing budget CRUD contract or category storage format.

## Decisions

### Keep the planner as a runtime-neutral view over budgets

Add a `BudgetPlanner` that accepts a read-only list of `Budget` models and exposes a comparison operation. The planner does not own storage or mutate budgets; callers can update their scenario models and request a fresh comparison. A new list of options is represented by constructing another planner. This keeps the feature independent of the existing storage adapters and avoids a second CRUD API.

### Represent each category key as name segments

Use the ordered array of ancestor and category names as the comparison key, rather than joining names into a delimited string. Arrays preserve the exact hierarchy even when a category name itself contains a separator. Names are compared exactly, and repeated names under different parents remain distinct paths.

### Return aligned rows with deterministic ordering

Return the budget names in input order and one comparison row per path in the union of the category trees. Each row contains its path and a totals array aligned by index with the budget-name list. Sort rows lexicographically by their path segments so output does not depend on which budget first introduced a path. A path absent from an option contributes zero.

### Validate the comparison inputs when producing results

Before building rows, reject duplicate budget names and duplicate category names among any set of siblings in each budget. Use a single `InvalidBudgetPlannerError` for these invalid inputs, including the offending budget and category path where available. Validation during comparison also catches invalid changes made to shared category objects after planner construction.

### Calculate every node total in one traversal

Walk each category tree recursively, accumulating leaf amounts and recording a total for each node path. This includes both leaf amounts and aggregate totals while visiting each node once. Keep the calculation consistent with `getCategoryTotal` and cover that equivalence in tests; this avoids repeatedly recalculating all descendants for every aggregate path.

## Risks / Trade-offs

- Shared budget objects can change between comparisons → validate and calculate from the current models on each comparison call.
- A zero in a comparison can mean either an absent category or a present category whose total is zero → retain the path union and budget labels so callers can distinguish absence only if they also inspect their source budgets.
- Lexicographic row ordering may differ from the original category-tree order → document the stable ordering and preserve the caller's budget-option order.

## Migration Plan

No persisted data format changes. Add the planner and comparison result types as an additive public API; existing budget CRUD and storage adapters remain unchanged. The feature can be rolled back by removing the new planner exports and implementation without migrating stored budgets.