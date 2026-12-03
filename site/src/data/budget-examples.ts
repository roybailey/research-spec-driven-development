import { AmountFrequency, type Budget } from '../../../dist/index.js';

export interface BudgetExample {
  title: string;
  description: string;
  budgets: Budget[];
}

export const initialBudgetExample: BudgetExample = {
  title: 'Compare monthly budget scenarios',
  description: 'See how changing housing and everyday costs affects each category.',
  budgets: [
    {
      name: 'Current home',
      categories: [
        {
          kind: 'aggregate',
          name: 'Housing',
          tags: ['house'],
          children: [
            { kind: 'leaf', name: 'Rent', amount: 1600, frequency: AmountFrequency.Monthly, tags: ['house'] },
            {
              kind: 'aggregate',
              name: 'Utilities',
              children: [
                { kind: 'leaf', name: 'Electricity', amount: 120, frequency: AmountFrequency.Monthly },
                { kind: 'leaf', name: 'Water', amount: 40, frequency: AmountFrequency.Monthly },
                { kind: 'leaf', name: 'Internet', amount: 780, frequency: AmountFrequency.Yearly, tags: ['entertainment'] },
              ],
            },
          ],
        },
        {
          kind: 'aggregate',
          name: 'Food',
          children: [
            { kind: 'leaf', name: 'Groceries', amount: 420, frequency: AmountFrequency.Monthly },
            { kind: 'leaf', name: 'Dining out', amount: 130, frequency: AmountFrequency.Monthly, tags: ['entertainment'] },
          ],
        },
        { kind: 'leaf', name: 'Transport', amount: 120, frequency: AmountFrequency.Monthly },
      ],
    },
    {
      name: 'Lower monthly costs',
      categories: [
        {
          kind: 'aggregate',
          name: 'Housing',
          tags: ['house'],
          children: [
            { kind: 'leaf', name: 'Rent', amount: 1450, frequency: AmountFrequency.Monthly, tags: ['house'] },
            {
              kind: 'aggregate',
              name: 'Utilities',
              children: [
                { kind: 'leaf', name: 'Electricity', amount: 105, frequency: AmountFrequency.Monthly },
                { kind: 'leaf', name: 'Water', amount: 40, frequency: AmountFrequency.Monthly },
              ],
            },
          ],
        },
        {
          kind: 'aggregate',
          name: 'Food',
          children: [
            { kind: 'leaf', name: 'Groceries', amount: 380, frequency: AmountFrequency.Monthly },
            { kind: 'leaf', name: 'Dining out', amount: 90, frequency: AmountFrequency.Monthly, tags: ['entertainment'] },
          ],
        },
        { kind: 'leaf', name: 'Transport', amount: 80, frequency: AmountFrequency.Monthly },
      ],
    },
    {
      name: 'Move to a higher-cost area',
      categories: [
        {
          kind: 'aggregate',
          name: 'Housing',
          tags: ['house'],
          children: [
            { kind: 'leaf', name: 'Rent', amount: 2100, frequency: AmountFrequency.Monthly, tags: ['house'] },
            {
              kind: 'aggregate',
              name: 'Utilities',
              children: [
                { kind: 'leaf', name: 'Electricity', amount: 130, frequency: AmountFrequency.Monthly },
                { kind: 'leaf', name: 'Water', amount: 50, frequency: AmountFrequency.Monthly },
                { kind: 'leaf', name: 'Internet', amount: 80, frequency: AmountFrequency.Monthly, tags: ['entertainment'] },
              ],
            },
          ],
        },
        {
          kind: 'aggregate',
          name: 'Food',
          children: [
            { kind: 'leaf', name: 'Groceries', amount: 500, frequency: AmountFrequency.Monthly },
            { kind: 'leaf', name: 'Dining out', amount: 160, frequency: AmountFrequency.Monthly, tags: ['entertainment'] },
          ],
        },
        { kind: 'leaf', name: 'Transport', amount: 110, frequency: AmountFrequency.Monthly },
      ],
    },
  ],
};