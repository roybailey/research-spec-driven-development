import { BudgetPlanner } from '../../../dist/index.js';

/**
 * @param {readonly import('../../../dist/index.js').Budget[]} budgets
 * @param {number} budgetIndex
 * @param {readonly string[]} path
 * @param {boolean} enabled
 */
export function updateBudgetComparison(budgets, budgetIndex, path, enabled) {
  const updatedBudgets = budgets.map((budget, index) => {
    if (index !== budgetIndex) {
      return budget;
    }

    return {
      ...budget,
      categories: updateCategories(budget.categories, path, enabled),
    };
  });

  return {
    budgets: updatedBudgets,
    comparison: new BudgetPlanner(updatedBudgets).compare(),
  };
}

export function getComparisonState(total, baseline) {
  if (total === baseline) {
    return 'equal';
  }

  return total > baseline ? 'higher' : 'lower';
}

function updateCategories(categories, path, enabled) {
  if (path.length === 0) {
    return categories;
  }

  const [name, ...descendantPath] = path;

  return categories.map((category) => {
    if (category.name !== name) {
      return category;
    }

    if (descendantPath.length === 0) {
      return { ...category, enabled };
    }

    if (category.kind !== 'aggregate') {
      return category;
    }

    return {
      ...category,
      children: updateCategories(category.children, descendantPath, enabled),
    };
  });
}