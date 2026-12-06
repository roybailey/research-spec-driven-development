# Proposal

## Why

Budget comparisons currently assume every category contributes to its totals, so visitors cannot explore how selectively disabling costs changes a scenario. Adding per-category enabled state will let the comparison demonstrate those effects while preserving the original example whenever the page is reloaded.

## What Changes

- Add an optional enabled flag to recursive budget categories, defaulting to enabled for existing examples and saved budgets.
- Recalculate category and tag totals so disabled categories contribute zero; disabling an aggregate suppresses its subtree without changing descendant settings.
- Hydrate the comparison table with independent, accessible controls for each budget/category node, show each node's tags, and update comparison colors and tag totals in the browser.
- Keep toggle state for the current page session only; reloading restores the static example defaults.
- Out of scope: persisting toggle changes, changing amount-frequency behavior, or changing budget CRUD semantics beyond preserving the optional flag.

## Capabilities

### New Capabilities
- `budget-category-enabled`: Optional enabled state for recursive budget categories and its effect on comparison totals and showcase controls.

### Modified Capabilities
- None.

## Impact

- Affects the category model, planner comparison metadata and aggregation, local-storage compatibility, the React comparison component, Astro hydration, tests, validation, and README guidance.
- No new persistence backend or server-side interaction infrastructure is required.