# Proposal

## Why

People need to compare multiple budget scenarios to understand how proposed changes, such as reducing costs or moving to a more expensive area, affect category totals. The current model stores budgets independently and provides no side-by-side comparison by category.

## What Changes

- Add a `BudgetPlanner` that holds multiple budgets and reports their category totals side by side, matching categories by the sequence of names from the root to each category.
- Treat a category path missing from a budget as having a total of zero in the comparison.
- Require sibling category names to be unique within budgets being compared so each full name path identifies one category; reject ambiguous trees.
- Keep comparisons neutral: do not designate a baseline or calculate differences.
- Out of scope: planner persistence, user interface, and changes to the existing budget CRUD or storage adapters.

## Capabilities

### New Capabilities
- `budget-comparison`: Compare category totals across named budget options using full hierarchy paths.

### Modified Capabilities
- None. The existing budget-management capability is still being developed in a separate change and will remain untouched.

## Impact

- A new planner API will consume the existing `Budget` and recursive category types and calculate totals through the existing category-total behavior.
- Public exports and Node.js tests will be added for side-by-side comparisons, missing paths, and ambiguous sibling names.
- The implementation remains runtime-neutral TypeScript ESM with no new dependencies; no cross-operating-system verification matrix is required.