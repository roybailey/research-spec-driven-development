# Spec Delta

## Purpose

The budget-comparison capability lets users inspect category totals across named budget options, matching categories by their complete hierarchy of names rather than by their position or object identity.

## ADDED Requirements

### Requirement: Category totals are aligned by full name path
The planner SHALL provide a side-by-side total for every category path in the union of the included budgets, identifying each option by its unique budget name and each category by its ordered sequence of ancestor and category names.

#### Scenario: Match the same category across budget options
- **WHEN** two budgets contain a category at the same full name path with different totals
- **THEN** the comparison reports both totals for that single path

#### Scenario: Keep same-named categories in different branches distinct
- **WHEN** budgets contain categories with the same name under different ancestors
- **THEN** the comparison reports separate totals for their different full name paths

### Requirement: Report zero for a category path missing from an option
For a path present in at least one included budget but absent from another, the planner SHALL report a total of zero for the budget where that path is absent.

#### Scenario: Compare a path missing from one budget
- **WHEN** a category path exists in one included budget and not another
- **THEN** the comparison includes the path for both options and reports zero for the missing category

### Requirement: Reject ambiguous budget or category names
The planner SHALL reject included budgets with duplicate names and SHALL reject any budget whose sibling categories have duplicate names, so each option and full category path is unambiguous.

#### Scenario: Reject duplicate budget names
- **WHEN** the planner is given multiple budgets with the same name
- **THEN** it rejects the input instead of producing indistinguishable options

#### Scenario: Reject duplicate sibling category names
- **WHEN** a budget contains sibling categories with the same name
- **THEN** the planner rejects the input instead of producing ambiguous paths

#### Scenario: Allow repeated names in separate branches
- **WHEN** a budget contains categories with the same name under different parents
- **THEN** the planner accepts the budget because their full name paths are distinct