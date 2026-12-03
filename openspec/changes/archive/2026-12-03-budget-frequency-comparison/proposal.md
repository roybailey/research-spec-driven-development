# Proposal

## Why

Budget items may represent costs paid monthly or yearly, but the model and planner currently expose only one unqualified amount. Showing both periods side by side will make different payment schedules comparable across budget scenarios without requiring duplicate inputs.

## What Changes

- Add a monthly/yearly frequency to amount-bearing categories and derive the counterpart period from the authoritative amount.
- Return monthly and yearly category totals from the planner, including aggregates whose children may use mixed frequencies.
- Treat stored leaves with no frequency as monthly for backward compatibility.
- Update the static comparison example and table to show paired Monthly and Yearly columns per budget, coloring the entered period by its baseline comparison and the derived leaf period grey.
- Keep aggregate totals baseline-colored in both periods.
- Out of scope: payment scheduling, interest or compounding, browser editing, and changes to persistence backends.

## Capabilities

### New Capabilities
- `budget-frequency-comparison`: frequency-qualified budget amounts, normalized comparison totals, and their static presentation.

### Modified Capabilities

## Impact

- Affects exported TypeScript types and functions in `src/budget-model.ts`, `src/budget-planner.ts`, and `src/index.ts`.
- Affects JSON compatibility in `src/budget-store.ts`, its Node tests, the static example data, and the React comparison table and Astro page.
- No new runtime dependency is expected. Conversion calculations remain unrounded; currency formatting controls displayed precision.