# Design

## Context

See `proposal.md` for motivation and the capability spec for observable behavior. Category leaves and aggregates currently have no enabled property; `getCategoryTotal()` sums aggregate children, and `BudgetPlanner` traverses every budget to produce path rows, per-budget metadata, and branch-aware tag totals. The local-storage adapter recursively normalizes legacy frequency and tag fields. The Astro page computes the initial comparison, and the React table is currently rendered without hydration.

## Goals / Non-Goals

**Goals:**
- Preserve existing category literals and saved data by treating an omitted enabled value as true.
- Keep category-row and tag-summary calculations consistent when one node or an ancestor is disabled.
- Reuse the current comparison view and planner for browser updates while retaining useful server-rendered initial output.

**Non-Goals:**
- Store showcase toggle state in local storage or add a new persistence mechanism.
- Change amount-frequency conversion, category path matching, or tag de-duplication rules.

## Decisions

### Optional node state with legacy-safe reads

Add `enabled?: boolean` to both category variants. Model calculations interpret only an explicit false value as disabled; local-storage reads normalize an omitted value to true in memory, recursively, while preserving explicit false. Do not rewrite storage during reads. This is additive and avoids requiring changes to existing TypeScript fixtures or a migration of stored records; making the field required would force a migration without adding behavior.

### Gate totals through the tree without cascading state

Make direct category-total calculation return zero for a disabled node. During planner traversal, carry effective ancestor state separately from each node's own enabled value. Use effective state for monthly/yearly amounts and tag contributions, but continue traversing disabled subtrees so rows and tag names remain present with zero totals and metadata retains each node's own flag. This preserves descendants' choices when a parent is re-enabled; cascading writes into every descendant was rejected because it would overwrite independent user settings.

Extend per-budget category metadata for present nodes with their node-local enabled value and tags; missing-path metadata remains missing and has no control. Keep metadata aligned with the existing budget order so each control and tag label belongs to the correct scenario.

### Hydrate the existing comparison view

Pass the original budgets and initial planner comparison from the Astro composition to the React view, and hydrate it with `client:load`. The view owns an immutable copy of the budget trees in React state and invokes the browser-safe `BudgetPlanner.compare()` after changing one node by budget index and full category path. Render the enabled control and that node's tags in the corresponding budget group. This keeps the initial comparison server-rendered and avoids moving calculation rules into UI code; a client-only island was rejected because it would withhold the table until JavaScript loads.

Do not persist the updated trees. Initial React state comes from the same static example used to render the page, so reloads restore that example's defaults. Preserve existing baseline-relative colors and monthly/yearly columns while refreshing category rows and tag totals from each comparison.

## Risks / Trade-offs

- [Server and browser initial state diverge] → Initialize the hydrated view from the exact budget data and comparison supplied by the Astro page, and keep updates immutable.
- [A disabled parent could hide descendant choices or incorrectly remove tags] → Keep node-local enabled metadata and continue traversing descendants while applying the ancestor gate only to computed amounts.
- [A legacy storage record could be rewritten merely by reading it] → Normalize into returned objects only; leave serialized storage untouched until an explicit write.
- [Hydration adds browser JavaScript to a page that is currently static] → Use the existing React integration and hydrate only the comparison component; keep all new state transient and avoid adding storage or service dependencies.

## Migration Plan

No persisted-data migration is needed. Old records without `enabled` remain enabled when read, and records with an explicit false value keep it. The static examples omit the field by default, so the initial page behavior remains unchanged until a visitor toggles a control. If rolling back the site change, the existing planner ignores the additive field; a rollback may therefore display those categories as enabled, but does not require transforming stored records.