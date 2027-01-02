import type { BudgetCategory, Budgets, CategoryId, Transaction } from "../types/finance";

export interface BudgetCategoryOption {
  id: BudgetCategory;
  label: string;
  transactionCategory: CategoryId;
}

export type BudgetStatus = "unset" | "safe" | "near" | "over";

export interface CategoryBudgetSummary {
  id: BudgetCategory;
  label: string;
  spent: number;
  limit: number | null;
  percent: number | null;
  remaining: number;
  overBy: number;
  status: BudgetStatus;
}

export const BUDGET_CATEGORIES: BudgetCategoryOption[] = [
  { id: "food", label: "Food", transactionCategory: "makan" },
  { id: "transport", label: "Transport", transactionCategory: "transport" },
  { id: "shopping", label: "Shopping", transactionCategory: "belanja" },
  { id: "other", label: "Other", transactionCategory: "lainnya" },
];

const TRANSACTION_TO_BUDGET: Record<CategoryId, BudgetCategory> = {
  makan: "food",
  transport: "transport",
  belanja: "shopping",
  lainnya: "other",
};

function roundAmount(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function getCurrentMonthExpenses(
  transactions: Transaction[],
  now: Date = new Date(),
): Record<BudgetCategory, number> {
  const totals: Record<BudgetCategory, number> = {
    food: 0,
    transport: 0,
    shopping: 0,
    other: 0,
  };
  const year = now.getFullYear();
  const month = now.getMonth();

  transactions.forEach((transaction) => {
    if (transaction.type !== "expense") return;
    if (!transaction.category || !Number.isFinite(transaction.amount)) return;
    const date = new Date(transaction.createdAt);
    if (Number.isNaN(date.getTime())) return;
    if (date.getFullYear() !== year || date.getMonth() !== month) return;
    const budgetCategory = TRANSACTION_TO_BUDGET[transaction.category];
    totals[budgetCategory] += transaction.amount;
  });

  return {
    food: roundAmount(totals.food),
    transport: roundAmount(totals.transport),
    shopping: roundAmount(totals.shopping),
    other: roundAmount(totals.other),
  };
}

export function getBudgetSummaries(
  transactions: Transaction[],
  budgets: Budgets | undefined,
  now: Date = new Date(),
): CategoryBudgetSummary[] {
  const expenses = getCurrentMonthExpenses(transactions, now);

  return BUDGET_CATEGORIES.map((category) => {
    const spent = expenses[category.id];
    const rawLimit = budgets?.[category.id];
    const limit = typeof rawLimit === "number" && Number.isFinite(rawLimit) && rawLimit > 0 ? rawLimit : null;

    if (limit === null) {
      return {
        id: category.id,
        label: category.label,
        spent,
        limit: null,
        percent: null,
        remaining: 0,
        overBy: 0,
        status: "unset",
      };
    }

    const percent = (spent / limit) * 100;
    const overBy = spent > limit ? roundAmount(spent - limit) : 0;
    const remaining = spent < limit ? roundAmount(limit - spent) : 0;
    const status: BudgetStatus = percent >= 100 ? "over" : percent >= 80 ? "near" : "safe";

    return {
      id: category.id,
      label: category.label,
      spent,
      limit,
      percent,
      remaining,
      overBy,
      status,
    };
  });
}
