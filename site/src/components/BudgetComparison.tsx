import { Fragment } from 'react';
import { AmountFrequency, type BudgetComparison as BudgetComparisonData } from '../../../dist/index.js';

interface Props {
  comparison: BudgetComparisonData;
}

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

function getComparisonState(total: number, baseline: number): string {
  if (total === baseline) {
    return 'equal';
  }

  return total > baseline ? 'higher' : 'lower';
}

export default function BudgetComparison({ comparison }: Props) {
  return (
    <div className="comparison-view">
      <div className="comparison-table-wrapper">
        <table className="comparison-table">
          <caption>Monthly and yearly category totals</caption>
          <thead>
            <tr>
              <th scope="col" rowSpan={2}>Category</th>
              {comparison.budgetNames.map((budgetName, index) => (
                <th key={budgetName} scope="colgroup" colSpan={2}>
                  {budgetName}
                  {index === 0 && <span className="baseline-marker"> (Baseline)</span>}
                </th>
              ))}
            </tr>
            <tr>
              {comparison.budgetNames.map((budgetName) => (
                <Fragment key={budgetName}>
                  <th scope="col">Monthly</th>
                  <th scope="col">Yearly</th>
                </Fragment>
              ))}
            </tr>
          </thead>
          <tbody>
            {comparison.rows.map(({ path, monthlyTotals, yearlyTotals, categoryMetadata }) => (
              <tr key={JSON.stringify(path)}>
                <th scope="row" aria-label={path.join(' / ')}>
                  <span
                    className="category-name"
                    style={{ paddingInlineStart: `${(path.length - 1) * 1.25}rem` }}
                  >
                    {path[path.length - 1]}
                  </span>
                </th>
                {comparison.budgetNames.map((budgetName, index) => (
                  <Fragment key={budgetName}>
                    {[AmountFrequency.Monthly, AmountFrequency.Yearly].map((frequency) => {
                      const total = frequency === AmountFrequency.Monthly
                        ? monthlyTotals[index]
                        : yearlyTotals[index];
                      const baseline = frequency === AmountFrequency.Monthly
                        ? monthlyTotals[0]
                        : yearlyTotals[0];
                      const metadata = categoryMetadata[index];
                      const isDerived = metadata.kind === 'leaf' && metadata.frequency !== frequency;
                      const state = isDerived
                        ? 'derived'
                        : getComparisonState(total, baseline);

                      return (
                        <td
                          key={`${budgetName}-${frequency}`}
                          className={`comparison-value comparison-value--${state}`}
                        >
                          {currencyFormatter.format(total)}
                        </td>
                      );
                    })}
                  </Fragment>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <section className="tag-legend" aria-labelledby="tag-legend-heading">
        <h2 id="tag-legend-heading">Tag totals</h2>
        {comparison.tagTotals.length > 0 && (
          <div className="comparison-table-wrapper">
            <table className="comparison-table tag-totals-table">
              <caption>Monthly and yearly totals by tag</caption>
              <thead>
                <tr>
                  <th scope="col" rowSpan={2}>Tag</th>
                  {comparison.budgetNames.map((budgetName) => (
                    <th key={budgetName} scope="colgroup" colSpan={2}>{budgetName}</th>
                  ))}
                </tr>
                <tr>
                  {comparison.budgetNames.map((budgetName) => (
                    <Fragment key={budgetName}>
                      <th scope="col">Monthly</th>
                      <th scope="col">Yearly</th>
                    </Fragment>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparison.tagTotals.map(({ tag, monthlyTotals, yearlyTotals }) => (
                  <tr key={tag}>
                    <th scope="row">{tag}</th>
                    {comparison.budgetNames.map((budgetName, index) => (
                      <Fragment key={budgetName}>
                        <td>{currencyFormatter.format(monthlyTotals[index])}</td>
                        <td>{currencyFormatter.format(yearlyTotals[index])}</td>
                      </Fragment>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}