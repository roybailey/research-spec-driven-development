# budget-category-enabled Specification

## Purpose

Allows budget categories to be enabled or disabled independently so users can compare how category choices affect normalized budget totals and tag summaries.

## Requirements

### Requirement: Categories default to enabled
Each budget category MUST support an optional enabled value, and an omitted value MUST be treated as enabled.

#### Scenario: New category omits enabled
- **WHEN** a budget category has no enabled value
- **THEN** its amount contributes to the budget comparison as enabled

### Requirement: Disabled categories exclude their amounts
A disabled category MUST contribute zero to its own monthly and yearly totals; a disabled aggregate MUST also exclude all descendant amounts without changing descendant enabled values.

#### Scenario: Disabled leaf
- **WHEN** a leaf category is disabled
- **THEN** its monthly and yearly comparison totals are zero

#### Scenario: Disabled aggregate with enabled descendants
- **WHEN** an aggregate is disabled while one or more descendants are enabled
- **THEN** the aggregate and every descendant contribute zero while each descendant retains its own enabled value

#### Scenario: Re-enabled aggregate
- **WHEN** a disabled aggregate is re-enabled
- **THEN** its totals include only descendants whose own enabled values are enabled

### Requirement: Planner comparisons reflect enabled state
Budget comparisons MUST retain rows for present category paths and calculate their normalized totals using enabled state, including ancestor state.

#### Scenario: Disabled category remains in comparison
- **WHEN** a category is present in a budget but disabled
- **THEN** its path remains in the comparison with zero monthly and yearly totals for that budget

#### Scenario: Disabled ancestor gates descendant rows
- **WHEN** a category has an enabled value below a disabled aggregate
- **THEN** its comparison row reports zero monthly and yearly totals for that budget

### Requirement: Tag totals reflect enabled amounts
Tag totals MUST use enabled category amounts while retaining every tag name present in the budget trees, including names whose contributing amounts are all disabled.

#### Scenario: Tag has only disabled contributions
- **WHEN** every category contributing to a tag is disabled or below a disabled aggregate
- **THEN** the comparison retains that tag with zero monthly and yearly totals for the affected budget

#### Scenario: Tag has enabled and disabled contributions
- **WHEN** a tag occurs on both enabled and disabled category branches
- **THEN** its totals include only the enabled contributions under the existing branch de-duplication rules

### Requirement: Stored categories remain compatible
Reading a stored category without an enabled value MUST treat it as enabled, and reading or writing a category with enabled set to false MUST preserve that value.

#### Scenario: Read legacy category
- **WHEN** a saved budget contains categories without enabled values
- **THEN** the categories are read as enabled without requiring the stored record to be rewritten

#### Scenario: Preserve disabled category
- **WHEN** a saved budget contains a category with enabled set to false and is read and saved again
- **THEN** the category remains disabled

### Requirement: Showcase controls are per budget and category
The comparison table MUST provide an accessible enabled control for each category present in each budget, and changing one control MUST affect only that budget's category value.

#### Scenario: Toggle a present category
- **WHEN** a visitor changes a category control for one budget
- **THEN** only that budget's category enabled value changes and its comparison is recalculated

#### Scenario: Category path is missing from a budget
- **WHEN** a comparison row has no corresponding category in a budget
- **THEN** that budget has no enabled control for the row

#### Scenario: Descendant control below disabled aggregate
- **WHEN** an aggregate is disabled and a descendant has its own enabled control
- **THEN** the control continues to reflect and change the descendant's own value while the aggregate still gates its totals

### Requirement: Showcase associates tags with their categories
The comparison table MUST display the tag labels belonging to each category node without restricting labels to a predefined vocabulary.

#### Scenario: Different budgets use different tags at the same path
- **WHEN** matching category paths have different tag labels in different budgets
- **THEN** each label is displayed with its corresponding budget's category node

### Requirement: Showcase toggle state is temporary
Changes made with showcase controls MUST remain only in the current page state and MUST NOT be persisted across reloads.

#### Scenario: Reload restores example defaults
- **WHEN** a visitor reloads the showcase after changing one or more controls
- **THEN** all categories return to the enabled values defined by the static example data