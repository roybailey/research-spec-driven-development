# Spec Delta

## Purpose

The budget-management capability lets users maintain multiple named budgets,
each with a recursive category structure, using storage suitable for a browser or Node.js runtime.

## ADDED Requirements

### Requirement: Categories are either amount-bearing leaves or aggregates
A category SHALL be either a named leaf with an amount or a named aggregate with child categories, and SHALL NOT have both an independent amount and children.

#### Scenario: Amount-bearing leaf
- **WHEN** a category is a leaf in a budget
- **THEN** it has a name and amount and has no child categories

#### Scenario: Aggregate category
- **WHEN** a category contains child categories
- **THEN** it has a name and children and its amount is derived rather than independently set

### Requirement: Aggregate totals are calculated recursively
The total of an aggregate category SHALL equal the sum of its descendant leaf amounts, regardless of category nesting depth.

#### Scenario: Total across four or more nested levels
- **WHEN** a budget contains aggregate categories nested at least four levels deep above amount-bearing leaves
- **THEN** each aggregate total equals the sum of its descendant leaf amounts, without adding any separate aggregate amount

### Requirement: Budgets are created and retrieved by unique name
The system SHALL allow multiple budgets to be created and retrieved by budget name, and a create operation SHALL NOT overwrite a budget that already has that name.

#### Scenario: Create and retrieve multiple budgets
- **WHEN** two budgets with different names are created
- **THEN** each can be retrieved by its own name with its category data intact

#### Scenario: Duplicate budget name
- **WHEN** a budget is created using a name that already exists
- **THEN** the create operation fails and the existing budget remains unchanged

### Requirement: Existing budgets can be updated and deleted by name
The system SHALL provide update and delete operations that address an existing budget by its unique name.

#### Scenario: Update a budget
- **WHEN** an existing budget is updated by name
- **THEN** a subsequent retrieval by that name returns the updated budget

#### Scenario: Delete a budget
- **WHEN** an existing budget is deleted by name
- **THEN** a subsequent retrieval by that name does not return the deleted budget

### Requirement: Missing budget operations report absence safely
Reading a budget by a name that does not exist SHALL return `undefined`; updating or deleting a budget by a name that does not exist SHALL return `false`.

#### Scenario: Read an unknown budget
- **WHEN** a budget is read using a name that does not exist
- **THEN** the read operation returns `undefined`

#### Scenario: Update an unknown budget
- **WHEN** a budget is updated using a name that does not exist
- **THEN** the update operation returns `false`

#### Scenario: Delete an unknown budget
- **WHEN** a budget is deleted using a name that does not exist
- **THEN** the delete operation returns `false`

### Requirement: Budget operations support pluggable browser and Node.js storage
The same budget model and CRUD behavior SHALL work with a caller-supplied browser local-storage adapter or in-memory adapter, without requiring browser globals in the shared model or CRUD behavior.

#### Scenario: Browser local-storage persistence
- **WHEN** budgets are written using the browser local-storage adapter and the adapter is initialized again
- **THEN** each stored budget can be retrieved by its unique name

#### Scenario: Node.js in-memory storage
- **WHEN** budget operations use the in-memory adapter in Node.js without browser globals
- **THEN** budgets can be created, retrieved, updated, and deleted through the same CRUD behavior