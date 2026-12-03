# Tasks

## 1. Add frequency-aware category totals

- [x] 1.1 Add the exported monthly/yearly frequency enum and period normalization to the budget model, preserving monthly as the default for existing total calls; add Node tests for both conversions, mixed-frequency aggregates, and unrounded values, update the API documentation, and verify with `npm test`.
- [x] 1.2 Add explicit frequencies to existing typed budget examples and fixtures while preserving their current monthly values; verify the package and Astro site build with `npm run site:build`.

## 2. Extend planner comparisons

- [x] 2.1 Return monthly and yearly totals plus per-budget category-kind/frequency metadata for each aligned path; update planner tests for mixed frequencies, missing-path zeroes, and stable ordering, and verify with `npm test`.
- [x] 2.2 Export the updated comparison types and document the new result shape and period-specific baseline comparison in `README.md`; verify the package tests with `npm test`.

## 3. Preserve stored budget compatibility

- [x] 3.1 Normalize missing frequencies to monthly when reading saved budgets and reject unsupported present frequency values; add local-storage tests for both cases and verify with `npm test`.
- [x] 3.2 Document the legacy read behavior and no-bulk-migration approach in `README.md`; verify the documentation matches the implemented storage behavior.

## 4. Show paired periods in the static showcase

- [x] 4.1 Update the three-budget example with at least one yearly amount while keeping each budget's single authoritative amount; verify the example comparison builds using `npm run site:build`.
- [x] 4.2 Render Monthly and Yearly subcolumns under each budget heading, preserve baseline-relative colors for entered leaf values and both aggregate periods, and show derived leaf values in grey; add static-render assertions and verify with `npm run site:build`.
- [x] 4.3 Update `README.md` with the frequency-aware showcase behavior and example-editing guidance; verify the documented site commands match `package.json` and run `npm run site:build`.

## 5. Verify integrated output

- [x] 5.1 Run `npm test` and `npm run site:build`, then inspect generated HTML for all three budget headings, paired period columns, representative normalized totals and styles, and absence of React hydration.