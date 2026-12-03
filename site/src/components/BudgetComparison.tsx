import type { BudgetComparison as BudgetComparisonData } from '../../../dist/index.js';

interface Props {
  comparison: BudgetComparisonData;
}

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

export default function BudgetComparison({ comparison }: Props) {
  return (
    <div className="comparison-table-wrapper">
      <table className="comparison-table">
        <caption>Monthly category totals</caption>
        <thead>
          <tr>
            <th scope="col">Category</th>
            {comparison.budgetNames.map((budgetName) => (
              <th key={budgetName} scope="col">{budgetName}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {comparison.rows.map(({ path, totals }) => (
            <tr key={JSON.stringify(path)}>
              <th scope="row" aria-label={path.join(' / ')}>
                <span
                  className="category-name"
                  style={{ paddingInlineStart: `${(path.length - 1) * 1.25}rem` }}
                >
                  {path[path.length - 1]}
                </span>
              </th>
              {totals.map((total, index) => (
                <td key={`${comparison.budgetNames[index]}-${total}`}>
                  {currencyFormatter.format(total)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}