# Design

## Context

See `proposal.md` for the motivation.
The project is a greenfield TypeScript codebase with no budget model or persistence layer yet.
The model must work in browsers and Node.js without requiring either runtime in its core.

## Goals / Non-Goals

**Goals:**
- Keep recursive budget categories and CRUD operations independent of the runtime.
- Support browser persistence through local storage and in-memory storage for Node.js use and tests.
- Preserve one source of truth for category amounts and aggregate totals.

**Non-Goals:**
- Provide durable server-side persistence, remote synchronization, or a user interface.
- Add database or other external runtime dependencies.

## Decisions

### Represent categories as leaves or aggregates

A category is either an amount-bearing leaf or an aggregate with child categories.
Aggregate totals are calculated recursively from children rather than stored separately.
This avoids conflicting parent and child amounts and supports arbitrary nesting,
including the required four or more levels.
A recursive discriminated union makes the two valid shapes explicit in TypeScript;
a shape that has both an amount and children is not part of the model.

### Inject a runtime-neutral storage adapter

Budget CRUD logic depends on a small storage contract, not on browser or Node.js globals.
Provide a browser local-storage adapter and an in-memory adapter;
the local-storage adapter receives a `Storage`-compatible object rather than accessing
`window.localStorage` at module load.
This keeps imports safe in Node.js and supports testing both adapters without browser globals.
In-memory storage is not durable, and Node.js callers that need persistence must supply their own adapter.

### Address budgets by unique name

Budget names serve as identifiers for create, read, update, and delete operations,
allowing multiple named budgets in one adapter.
Creating a budget with an existing name must not silently overwrite it;
updates and deletes target an existing budget by its name.
The local-storage adapter serializes each budget as JSON under a namespaced key,
while the in-memory adapter uses the same name-to-budget mapping contract.

### Persist source data, derive totals

Adapters persist budget names and category trees, not cached aggregate totals.
Totals are derived from leaf amounts when the model is used,
so stored or edited aggregates cannot become stale relative to their children.
Storage and serialization failures are surfaced to the caller instead of being treated as an empty budget.

## Risks / Trade-offs

- Browser local storage can be unavailable, full, or contain invalid JSON → surface adapter errors to the caller and do not silently discard or replace data.
- In-memory storage loses data when its process ends → document it as a pluggable non-durable option, not server persistence.
- Separate local-storage entries do not provide cross-tab transaction guarantees → concurrent multi-tab conflict resolution is outside this change.