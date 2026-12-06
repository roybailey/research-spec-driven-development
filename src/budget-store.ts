import { AmountFrequency, type BudgetCategory } from './budget-model.js';

export interface Budget {
  name: string;
  categories: BudgetCategory[];
}

export interface BudgetStorage {
  get(name: string): Budget | undefined;
  set(budget: Budget): void;
  delete(name: string): boolean;
}

export interface StorageCompatible {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export class DuplicateBudgetError extends Error {
  constructor(name: string) {
    super(`A budget named "${name}" already exists.`);
    this.name = 'DuplicateBudgetError';
  }
}

export class InMemoryBudgetStorage implements BudgetStorage {
  private readonly budgets = new Map<string, Budget>();

  get(name: string): Budget | undefined {
    return this.budgets.get(name);
  }

  set(budget: Budget): void {
    this.budgets.set(budget.name, budget);
  }

  delete(name: string): boolean {
    return this.budgets.delete(name);
  }
}

export class LocalStorageBudgetStorage implements BudgetStorage {
  constructor(private readonly storage: StorageCompatible) {}

  get(name: string): Budget | undefined {
    const serialized = this.storage.getItem(this.keyFor(name));
    if (serialized === null) {
      return undefined;
    }

    const budget = JSON.parse(serialized) as Budget;

    return {
      ...budget,
      categories: budget.categories.map((category) =>
        normalizeStoredCategory(category, name),
      ),
    };
  }

  set(budget: Budget): void {
    const serialized = JSON.stringify(budget);
    if (serialized === undefined) {
      throw new TypeError('Budget could not be serialized.');
    }

    this.storage.setItem(this.keyFor(budget.name), serialized);
  }

  delete(name: string): boolean {
    const key = this.keyFor(name);
    const exists = this.storage.getItem(key) !== null;
    this.storage.removeItem(key);
    return exists;
  }

  private keyFor(name: string): string {
    return `budget-management:${name}`;
  }
}

export class BudgetManager {
  constructor(private readonly storage: BudgetStorage) {}

  create(budget: Budget): void {
    if (this.storage.get(budget.name) !== undefined) {
      throw new DuplicateBudgetError(budget.name);
    }

    this.storage.set(budget);
  }

  read(name: string): Budget | undefined {
    return this.storage.get(name);
  }

  update(name: string, categories: BudgetCategory[]): boolean {
    const budget = this.storage.get(name);
    if (budget === undefined) {
      return false;
    }

    this.storage.set({ ...budget, categories });
    return true;
  }

  delete(name: string): boolean {
    return this.storage.delete(name);
  }
}

function normalizeStoredCategory(
  category: BudgetCategory,
  budgetName: string,
): BudgetCategory {
  if (category.kind === 'leaf') {
    const frequency = (category as { frequency?: unknown }).frequency;

    if (frequency === undefined) {
      return {
        ...category,
        frequency: AmountFrequency.Monthly,
        enabled: category.enabled ?? true,
        tags: category.tags ?? [],
      };
    }

    if (frequency !== AmountFrequency.Monthly && frequency !== AmountFrequency.Yearly) {
      throw new TypeError(
        `Stored budget "${budgetName}" has unsupported amount frequency "${String(frequency)}".`,
      );
    }

    return {
      ...category,
      enabled: category.enabled ?? true,
      tags: category.tags ?? [],
    };
  }

  return {
    ...category,
    enabled: category.enabled ?? true,
    tags: category.tags ?? [],
    children: category.children.map((child) =>
      normalizeStoredCategory(child, budgetName),
    ),
  };
}