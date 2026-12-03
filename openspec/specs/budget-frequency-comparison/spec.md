# budget-frequency-comparison Specification

## Purpose

Lets budgets express costs paid monthly or yearly and compare both normalized periods across scenarios, including mixed-frequency categories and legacy stored budgets.

## Requirements

### Requirement: Amount-bearing categories identify their amount frequency
Each amount-bearing category MUST contain one authoritative amount with a frequency of monthly or yearly. The system MUST derive the counterpart period by multiplying a monthly amount by 12 or dividing a yearly amount by 12, without rounding the calculation.

#### Scenario: Derive yearly value from a monthly amount
- **WHEN** a category amount of 100 has monthly frequency
- **THEN** its monthly value is 100 and its derived yearly value is 1200

#### Scenario: Derive monthly value from a yearly amount
- **WHEN** a category amount of 1200 has yearly frequency
- **THEN** its yearly value is 1200 and its derived monthly value is 100

### Requirement: Category totals are available in a requested period
The system MUST calculate category totals in a requested monthly or yearly period by normalizing each descendant amount to that period before summing. When a caller omits the period from an existing total request, the system MUST use monthly to preserve existing behavior.

#### Scenario: Aggregate mixed-frequency children monthly
- **WHEN** an aggregate contains a monthly amount of 100 and a yearly amount of 1200
- **THEN** its monthly total is 200

#### Scenario: Aggregate mixed-frequency children yearly
- **WHEN** an aggregate contains a monthly amount of 100 and a yearly amount of 1200
- **THEN** its yearly total is 2400

### Requirement: Planner comparisons include both periods for each path
For every category path and budget, a comparison MUST provide normalized monthly and yearly totals and identify the configured frequency for amount-bearing categories. Aggregate categories MUST have no single configured frequency in the comparison result.

#### Scenario: Compare a yearly leaf and its aggregate
- **WHEN** a yearly amount-bearing category is included in a budget comparison
- **THEN** the result includes its monthly and yearly values, its configured yearly frequency, and the aggregate path totals for both periods

#### Scenario: Align a path missing from one budget
- **WHEN** a category path exists in one compared budget but not another
- **THEN** the missing budget has a zero monthly total and a zero yearly total for that path

### Requirement: Legacy stored amounts default to monthly
When the system reads a stored amount-bearing category with no frequency, it MUST interpret that amount as monthly. A stored frequency other than monthly or yearly MUST NOT be silently interpreted as either supported frequency.

#### Scenario: Read a legacy saved budget
- **WHEN** a saved budget contains an amount-bearing category without a frequency
- **THEN** the category is read with monthly frequency and its yearly value is derived from that amount

#### Scenario: Read an unsupported stored frequency
- **WHEN** a saved budget contains a frequency other than monthly or yearly
- **THEN** the system reports the stored data as invalid instead of silently deriving comparison totals

### Requirement: Static comparison presents frequency and comparison status
The static comparison page MUST show Monthly and Yearly subcolumns grouped under each budget name. Amount-bearing category values MUST show the configured period in the existing baseline-relative comparison color and the derived period in grey; aggregate totals MUST use comparison colors for both periods.

#### Scenario: Render a leaf in its configured period
- **WHEN** a monthly amount-bearing category is shown beside the first budget baseline
- **THEN** its monthly value uses black, red, or green according to its comparison with the baseline monthly value, and its yearly value is grey

#### Scenario: Render an aggregate in both periods
- **WHEN** an aggregate category is shown beside the first budget baseline
- **THEN** both its monthly and yearly values use black, red, or green according to comparison with the corresponding baseline period

#### Scenario: Render without browser interaction
- **WHEN** the comparison page is generated
- **THEN** the page contains the grouped period values as static HTML without interactive controls or React hydration