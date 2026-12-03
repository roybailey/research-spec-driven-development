# Design

## Context

See `proposal.md` for motivation and `specs/budget-frequency-comparison/spec.md` for externally visible behavior. Amount-bearing leaves currently store one number; aggregates sum those numbers recursively, and planner rows expose one total per budget and path. Local-storage records are parsed without normalization, while the React comparison table displays one value per budget.

## Goals / Non-Goals

**Goals:**
- Preserve a single source of truth for each leaf amount while providing normalized monthly and yearly totals.
- Preserve existing saved data and the current no-argument monthly total behavior.
- Keep frequency and comparison metadata available to the static view without moving calculation logic into React.

**Non-Goals:**
- Model payment dates, irregular payment schedules, interest, or compounding; frequency conversion is simple annualization.
- Rewrite every local-storage record proactively or add another persistence backend.

## Decisions

- Export a string-valued `AmountFrequency` enum with `monthly` and `yearly` values, and require it on newly constructed amount-bearing leaves. This makes the supported inputs explicit in TypeScript; a broader arbitrary-period model would add complexity without a current requirement.
- Normalize amounts at the model/planner boundary. A monthly amount maps to yearly by multiplying by 12, and a yearly amount maps to monthly by dividing by 12. Keep calculations and comparisons unrounded; the existing currency formatter controls display precision. This avoids cumulative rounding in nested aggregates, at the cost of displayed values occasionally rounding to the same cents despite differing comparison values.
- Extend category total calculation to accept a requested frequency, defaulting omitted requests to monthly. This preserves current callers while making the result unambiguous for callers that ask for yearly values.
- Represent each planner path with monthly and yearly values per budget and per-cell category metadata (leaf frequency, aggregate, or missing). Keep existing path alignment, missing-path zeroes, budget order, and deterministic path sorting. Per-cell metadata is needed because the same path can be a leaf in one budget and an aggregate in another.
- Normalize legacy JSON at the storage read boundary: a missing leaf frequency becomes monthly in the returned budget, while an unsupported present value is reported as invalid data. Do not scan or rewrite local storage; ordinary subsequent writes persist the normalized typed budget.
- Keep comparison rendering in the existing React view, rendered by Astro without hydration. Use grouped budget headers with Monthly and Yearly subheaders; compare each period to the first budget's matching period. Style each leaf cell by its own configured frequency, and style aggregate cells by comparison in both periods.

## Risks / Trade-offs

- **[Changed comparison result shape can affect callers]** The exported comparison contract changes from one number per cell to two period values plus metadata; update the package exports, tests, and all in-repository consumers together.
- **[Legacy JSON can contain malformed values]** Default only a missing frequency to monthly; reject unsupported present values rather than silently misstate costs, and test the storage read path.
- **[Annualized monthly values may be fractional]** Preserve precision for aggregation and comparison, then format for display; document that the value is an annualized equivalent, not a payment schedule.
- **[Paired columns increase table width]** Preserve the existing horizontal scrolling wrapper and ensure the grouped headers remain accessible.

## Migration Plan

No bulk migration is needed. When an older saved budget is read, normalize missing leaf frequencies to monthly in memory; subsequent writes use the new explicit frequency field. Update static example data and all typed leaf fixtures to specify monthly or yearly. If implementation is rolled back, old saved records remain readable because this change does not remove or rename their existing fields.