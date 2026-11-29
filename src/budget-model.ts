export interface BudgetLeaf {
  kind: 'leaf';
  name: string;
  amount: number;
  children?: never;
}

export interface BudgetAggregate {
  kind: 'aggregate';
  name: string;
  children: BudgetCategory[];
  amount?: never;
}

export type BudgetCategory = BudgetLeaf | BudgetAggregate;

export function getCategoryTotal(category: BudgetCategory): number {
  if (category.kind === 'leaf') {
    return category.amount;
  }

  return category.children.reduce(
    (total, child) => total + getCategoryTotal(child),
    0,
  );
}