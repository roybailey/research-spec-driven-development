import {
  AmountFrequency,
  getCategoryTotal,
  type BudgetCategory,
} from './budget-model.js';
import type { Budget } from './budget-store.js';

export type BudgetComparisonCategoryMetadata =
  | {
      kind: 'leaf';
      frequency: AmountFrequency;
      enabled: boolean;
      tags: readonly string[];
    }
  | { kind: 'aggregate'; enabled: boolean; tags: readonly string[] }
  | { kind: 'missing' };

export interface BudgetComparisonRow {
  path: readonly string[];
  monthlyTotals: readonly number[];
  yearlyTotals: readonly number[];
  categoryMetadata: readonly BudgetComparisonCategoryMetadata[];
}

export interface BudgetComparisonTagTotals {
  tag: string;
  monthlyTotals: readonly number[];
  yearlyTotals: readonly number[];
}

export interface BudgetComparison {
  budgetNames: readonly string[];
  rows: readonly BudgetComparisonRow[];
  tagTotals: readonly BudgetComparisonTagTotals[];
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

interface BudgetTotals {
  categoryTotals: Map<string, CategoryTotal>;
  tagTotals: Map<string, PeriodTotals>;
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

    const budgetTotals: BudgetTotals[] = this.budgets.map((budget) => {
      const categoryTotals = new Map<string, CategoryTotal>();
      const tagTotals = new Map<string, PeriodTotals>();
      collectCategoryTotals(
        budget.categories,
        [],
        categoryTotals,
        new Set(),
        true,
        tagTotals,
      );
      return { categoryTotals, tagTotals };
    });
    const paths = new Map<string, string[]>();

    for (const { categoryTotals } of budgetTotals) {
      for (const [key, categoryTotal] of categoryTotals) {
        paths.set(key, categoryTotal.path);
      }
    }

    const rows = [...paths.entries()]
      .sort(([, left], [, right]) => compareCategoryPaths(left, right))
      .map(([key, path]) => ({
        path: [...path],
        monthlyTotals: budgetTotals.map(({ categoryTotals }) =>
          categoryTotals.get(key)?.monthlyTotal ?? 0,
        ),
        yearlyTotals: budgetTotals.map(({ categoryTotals }) =>
          categoryTotals.get(key)?.yearlyTotal ?? 0,
        ),
        categoryMetadata: budgetTotals.map((totals): BudgetComparisonCategoryMetadata =>
          totals.categoryTotals.get(key)?.categoryMetadata ?? { kind: 'missing' },
        ),
      }));
    const tagNames = new Set<string>();

    for (const { tagTotals } of budgetTotals) {
      for (const tag of tagTotals.keys()) {
        tagNames.add(tag);
      }
    }

    const tagTotals = [...tagNames]
      .sort(compareTagNames)
      .map((tag) => ({
        tag,
        monthlyTotals: budgetTotals.map(({ tagTotals: totals }) =>
          totals.get(tag)?.monthlyTotal ?? 0,
        ),
        yearlyTotals: budgetTotals.map(({ tagTotals: totals }) =>
          totals.get(tag)?.yearlyTotal ?? 0,
        ),
      }));

    return {
      budgetNames: this.budgets.map((budget) => budget.name),
      rows,
      tagTotals,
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
  ancestorTags: ReadonlySet<string>,
  ancestorsEnabled: boolean,
  tagTotals: Map<string, PeriodTotals>,
): PeriodTotals {
  let monthlyTotal = 0;
  let yearlyTotal = 0;

  for (const category of categories) {
    const path = [...parentPath, category.name];
    const enabled = ancestorsEnabled && category.enabled !== false;
    const categoryTags = new Set(category.tags ?? []);
    const descendantTags = new Set(ancestorTags);

    for (const tag of categoryTags) {
      descendantTags.add(tag);
    }

    let categoryMonthlyTotal: number;
    let categoryYearlyTotal: number;
    let categoryMetadata: BudgetComparisonCategoryMetadata;

    if (category.kind === 'leaf') {
      categoryMonthlyTotal = enabled
        ? getCategoryTotal(category, AmountFrequency.Monthly)
        : 0;
      categoryYearlyTotal = enabled
        ? getCategoryTotal(category, AmountFrequency.Yearly)
        : 0;
      categoryMetadata = {
        kind: 'leaf',
        frequency: category.frequency,
        enabled: category.enabled !== false,
        tags: [...(category.tags ?? [])],
      };
    } else {
      const aggregateTotals = collectCategoryTotals(
        category.children,
        path,
        totals,
        descendantTags,
        enabled,
        tagTotals,
      );
      categoryMonthlyTotal = aggregateTotals.monthlyTotal;
      categoryYearlyTotal = aggregateTotals.yearlyTotal;
      categoryMetadata = {
        kind: 'aggregate',
        enabled: category.enabled !== false,
        tags: [...(category.tags ?? [])],
      };
    }

    totals.set(JSON.stringify(path), {
      path,
      monthlyTotal: categoryMonthlyTotal,
      yearlyTotal: categoryYearlyTotal,
      categoryMetadata,
    });

    for (const tag of categoryTags) {
      if (ancestorTags.has(tag)) {
        continue;
      }

      const currentTotals = tagTotals.get(tag) ?? { monthlyTotal: 0, yearlyTotal: 0 };
      tagTotals.set(tag, {
        monthlyTotal: currentTotals.monthlyTotal + categoryMonthlyTotal,
        yearlyTotal: currentTotals.yearlyTotal + categoryYearlyTotal,
      });
    }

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

function compareTagNames(left: string, right: string): number {
  if (left < right) {
    return -1;
  }
  if (left > right) {
    return 1;
  }

  return 0;
}