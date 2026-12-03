export enum AmountFrequency {
  Monthly = 'monthly',
  Yearly = 'yearly',
}

export interface BudgetLeaf {
  kind: 'leaf';
  name: string;
  amount: number;
  frequency: AmountFrequency;
  tags?: string[];
  children?: never;
}

export interface BudgetAggregate {
  kind: 'aggregate';
  name: string;
  children: BudgetCategory[];
  tags?: string[];
  amount?: never;
}

export type BudgetCategory = BudgetLeaf | BudgetAggregate;

export function getCategoryTotal(
  category: BudgetCategory,
  frequency: AmountFrequency = AmountFrequency.Monthly,
): number {
  if (category.kind === 'leaf') {
    const sourceFrequency = category.frequency ?? AmountFrequency.Monthly;

    if (sourceFrequency === frequency) {
      return category.amount;
    }

    if (sourceFrequency === AmountFrequency.Monthly) {
      return category.amount * 12;
    }

    if (sourceFrequency === AmountFrequency.Yearly) {
      return category.amount / 12;
    }

    throw new TypeError(`Unsupported amount frequency: ${sourceFrequency}`);
  }

  return category.children.reduce(
    (total, child) => total + getCategoryTotal(child, frequency),
    0,
  );
}