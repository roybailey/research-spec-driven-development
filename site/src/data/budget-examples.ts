import type { Budget } from '../../../dist/index.js';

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
          children: [
            { kind: 'leaf', name: 'Rent', amount: 1600 },
            {
              kind: 'aggregate',
              name: 'Utilities',
              children: [
                { kind: 'leaf', name: 'Electricity', amount: 120 },
                { kind: 'leaf', name: 'Water', amount: 40 },
                { kind: 'leaf', name: 'Internet', amount: 65 },
              ],
            },
          ],
        },
        {
          kind: 'aggregate',
          name: 'Food',
          children: [
            { kind: 'leaf', name: 'Groceries', amount: 420 },
            { kind: 'leaf', name: 'Dining out', amount: 130 },
          ],
        },
        { kind: 'leaf', name: 'Transport', amount: 120 },
      ],
    },
    {
      name: 'Lower monthly costs',
      categories: [
        {
          kind: 'aggregate',
          name: 'Housing',
          children: [
            { kind: 'leaf', name: 'Rent', amount: 1450 },
            {
              kind: 'aggregate',
              name: 'Utilities',
              children: [
                { kind: 'leaf', name: 'Electricity', amount: 105 },
                { kind: 'leaf', name: 'Water', amount: 38 },
              ],
            },
          ],
        },
        {
          kind: 'aggregate',
          name: 'Food',
          children: [
            { kind: 'leaf', name: 'Groceries', amount: 380 },
            { kind: 'leaf', name: 'Dining out', amount: 90 },
          ],
        },
        { kind: 'leaf', name: 'Transport', amount: 80 },
      ],
    },
    {
      name: 'Move to a higher-cost area',
      categories: [
        {
          kind: 'aggregate',
          name: 'Housing',
          children: [
            { kind: 'leaf', name: 'Rent', amount: 2100 },
            {
              kind: 'aggregate',
              name: 'Utilities',
              children: [
                { kind: 'leaf', name: 'Electricity', amount: 130 },
                { kind: 'leaf', name: 'Water', amount: 50 },
                { kind: 'leaf', name: 'Internet', amount: 80 },
              ],
            },
          ],
        },
        {
          kind: 'aggregate',
          name: 'Food',
          children: [
            { kind: 'leaf', name: 'Groceries', amount: 500 },
            { kind: 'leaf', name: 'Dining out', amount: 160 },
          ],
        },
        { kind: 'leaf', name: 'Transport', amount: 110 },
      ],
    },
  ],
};