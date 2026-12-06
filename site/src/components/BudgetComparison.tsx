import { Fragment, useState } from 'react';
import {
  AmountFrequency,
  type Budget,
  type BudgetComparison as BudgetComparisonData,
} from '../../../dist/index.js';
import {
  getComparisonState,
  updateBudgetComparison,
} from './budget-state.mjs';

interface Props {
  budgets: readonly Budget[];
  comparison: BudgetComparisonData;
}

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

export default function BudgetComparison({ budgets, comparison: initialComparison }: Props) {
  const [comparisonState, setComparisonState] = useState(() => ({
    budgets,
    comparison: initialComparison,
  }));
  const { comparison } = comparisonState;

  const handleEnabledChange = (budgetIndex: number, path: readonly string[], enabled: boolean) => {
    setComparisonState((current) =>
      updateBudgetComparison(current.budgets, budgetIndex, path, enabled),
    );
  };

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
                      const hasCategory = metadata.kind !== 'missing';

                      return (
                        <td
                          key={`${budgetName}-${frequency}`}
                          className={`comparison-value comparison-value--${state}`}
                        >
                          <span>{currencyFormatter.format(total)}</span>
                          {frequency === AmountFrequency.Monthly && hasCategory && (
                            <div className="category-details">
                              <label className="category-toggle">
                                <input
                                  type="checkbox"
                                  checked={metadata.enabled}
                                  aria-label={`Enable ${path.join(' / ')} in ${budgetName}`}
                                  onChange={(event) =>
                                    handleEnabledChange(index, path, event.currentTarget.checked)
                                  }
                                />
                                <span>Enabled</span>
                              </label>
                              {metadata.tags.length > 0 && (
                                <span
                                  className="category-tags"
                                  aria-label={`Tags for ${path.join(' / ')} in ${budgetName}`}
                                >
                                  {metadata.tags.map((tag, tagIndex) => (
                                    <span className="category-tag" key={`${tag}-${tagIndex}`}>
                                      {tag}
                                    </span>
                                  ))}
                                </span>
                              )}
                            </div>
                          )}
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