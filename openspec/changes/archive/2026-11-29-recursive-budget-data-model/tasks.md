# Tasks

## 1. Runtime and test foundation

- [x] 1.1 Configure the package and TypeScript build for ESM output usable by Node.js 20.19+ and modern browsers, keeping shared modules free of Node-only APIs; verify `npm run build` succeeds and the compiled public entry imports in Node.js.
- [x] 1.2 Add a Node.js built-in `node:test` harness and an npm test script for the compiled output; verify `npm test` discovers and runs the test suite on Node.js 20.19+.

## 2. Recursive category model

- [x] 2.1 Implement and export recursive discriminated types for amount-bearing leaves and child aggregates, plus a recursive aggregate-total utility; add Node tests for leaf totals and a budget nested at least four levels deep, and verify `npm test` passes.

## 3. Runtime-neutral budget operations

- [x] 3.1 Update the budget-management spec to record the approved missing-name behavior (read returns `undefined`; update and delete return `false`), and verify the spec includes testable scenarios for those outcomes.
- [x] 3.2 Define the runtime-neutral storage contract and implement the in-memory adapter and name-based budget CRUD; add Node tests for multiple budgets, duplicate-name rejection without overwriting, update/delete, and the missing-name behavior, then verify `npm test` passes.

## 4. Browser local-storage adapter

- [x] 4.1 Implement a local-storage adapter that accepts an injected `Storage`-compatible object, namespaces per-budget JSON entries, and surfaces storage or serialization errors; add Node tests using a storage-compatible test double for persistence across adapter instances, CRUD parity, and error cases, then verify `npm test` passes without browser globals.

## 5. Documentation and cross-platform verification

- [x] 5.1 Document the recursive model, budget CRUD API, browser local-storage and non-durable in-memory options, and build/test commands in `README.md`; verify examples match the exported API and the documented commands pass.
- [ ] 5.2 Add a CI matrix for Windows, macOS, and Linux that installs dependencies and runs the build and Node test suite on Node.js 20.19+; verify all matrix jobs pass.