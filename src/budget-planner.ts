import {
  AmountFrequency,
  getCategoryTotal,
  type BudgetCategory,
} from './budget-model.js';
import type { Budget } from './budget-store.js';

export type BudgetComparisonCategoryMetadata =
  | { kind: 'leaf'; frequency: AmountFrequency }
  | { kind: 'aggregate' }
  | { kind: 'missing' };

export interface BudgetComparisonRow {
  path: readonly string[];
  monthlyTotals: readonly number[];
  yearlyTotals: readonly number[];
  categoryMetadata: readonly BudgetComparisonCategoryMetadata[];
}

export interface BudgetComparison {
  budgetNames: readonly string[];
  rows: readonly BudgetComparisonRow[];
}

interface CategoryTotal {
  path: string[];
  monthlyTotal: number;
  yearlyTotal: number;
  categoryMetadata: BudgetComparisonCategoryMetadata;
}

interface PeriodTotals {
  monthlyTotal: number;
  yearlyTotal: number;
}

export class InvalidBudgetPlannerError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidBudgetPlannerError';
  }
}

export class BudgetPlanner {
  private readonly budgets: readonly Budget[];

  constructor(budgets: readonly Budget[]) {
    this.budgets = [...budgets];
  }

  compare(): BudgetComparison {
    validateBudgets(this.budgets);

    const budgetTotals = this.budgets.map((budget) => {
      const totals = new Map<string, CategoryTotal>();
      collectCategoryTotals(budget.categories, [], totals);
      return totals;
    });
    const paths = new Map<string, string[]>();

    for (const totals of budgetTotals) {
      for (const [key, categoryTotal] of totals) {
        paths.set(key, categoryTotal.path);
      }
    }

    const rows = [...paths.entries()]
      .sort(([, left], [, right]) => compareCategoryPaths(left, right))
      .map(([key, path]) => ({
        path: [...path],
        monthlyTotals: budgetTotals.map((totals) => totals.get(key)?.monthlyTotal ?? 0),
        yearlyTotals: budgetTotals.map((totals) => totals.get(key)?.yearlyTotal ?? 0),
        categoryMetadata: budgetTotals.map((totals): BudgetComparisonCategoryMetadata =>
          totals.get(key)?.categoryMetadata ?? { kind: 'missing' },
        ),
      }));

    return {
      budgetNames: this.budgets.map((budget) => budget.name),
      rows,
    };
  }
}

function validateBudgets(budgets: readonly Budget[]): void {
  const budgetNames = new Set<string>();

  for (const budget of budgets) {
    if (budgetNames.has(budget.name)) {
      throw new InvalidBudgetPlannerError(
        `A budget named "${budget.name}" is included more than once.`,
      );
    }

    budgetNames.add(budget.name);
    validateCategoryNames(budget.categories, budget.name, []);
  }
}

function validateCategoryNames(
  categories: readonly BudgetCategory[],
  budgetName: string,
  parentPath: readonly string[],
): void {
  const siblingNames = new Set<string>();

  for (const category of categories) {
    const path = [...parentPath, category.name];

    if (siblingNames.has(category.name)) {
      throw new InvalidBudgetPlannerError(
        `Budget "${budgetName}" has duplicate sibling category names at path ${JSON.stringify(path)}.`,
      );
    }

    siblingNames.add(category.name);

    if (category.kind === 'aggregate') {
      validateCategoryNames(category.children, budgetName, path);
    }
  }
}

function collectCategoryTotals(
  categories: readonly BudgetCategory[],
  parentPath: readonly string[],
  totals: Map<string, CategoryTotal>,
): PeriodTotals {
  let monthlyTotal = 0;
  let yearlyTotal = 0;

  for (const category of categories) {
    const path = [...parentPath, category.name];
    let categoryMonthlyTotal: number;
    let categoryYearlyTotal: number;
    let categoryMetadata: BudgetComparisonCategoryMetadata;

    if (category.kind === 'leaf') {
      categoryMonthlyTotal = getCategoryTotal(category, AmountFrequency.Monthly);
      categoryYearlyTotal = getCategoryTotal(category, AmountFrequency.Yearly);
      categoryMetadata = { kind: 'leaf', frequency: category.frequency };
    } else {
      const aggregateTotals = collectCategoryTotals(category.children, path, totals);
      categoryMonthlyTotal = aggregateTotals.monthlyTotal;
      categoryYearlyTotal = aggregateTotals.yearlyTotal;
      categoryMetadata = { kind: 'aggregate' };
    }

    totals.set(JSON.stringify(path), {
      path,
      monthlyTotal: categoryMonthlyTotal,
      yearlyTotal: categoryYearlyTotal,
      categoryMetadata,
    });
    monthlyTotal += categoryMonthlyTotal;
    yearlyTotal += categoryYearlyTotal;
  }

  return { monthlyTotal, yearlyTotal };
}

function compareCategoryPaths(left: readonly string[], right: readonly string[]): number {
  const sharedLength = Math.min(left.length, right.length);

  for (let index = 0; index < sharedLength; index += 1) {
    if (left[index] < right[index]) {
      return -1;
    }
    if (left[index] > right[index]) {
      return 1;
    }
  }

  return left.length - right.length;
}