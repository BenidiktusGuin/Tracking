import type { LucideIcon } from "lucide-react";
import type { BudgetCategory, Budgets, CategoryId, Transaction } from "../types/finance";
import { CATEGORY_LIST, getCategoryMeta } from "./categories";
import type { CategoryGroup } from "./categories";

export interface BudgetCategoryOption {
  id: BudgetCategory;
  label: string;
  transactionCategory: CategoryId;
  group: CategoryGroup;
  color: string;
  icon: LucideIcon;
}

export type BudgetStatus = "unset" | "safe" | "near" | "reached" | "over";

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

export interface BudgetOverview {
  totalSpent: number;
  totalLimit: number | null;
  percent: number | null;
  remaining: number;
  overBy: number;
  status: BudgetStatus;
}

export const BUDGET_CATEGORIES: BudgetCategoryOption[] = CATEGORY_LIST.map((category) => ({
  id: category.budgetCategory,
  label: category.label,
  transactionCategory: category.id,
  group: category.group,
  color: category.color,
  icon: category.icon,
}));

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
    bills: 0,
    health: 0,
    shopping: 0,
    entertainment: 0,
    education: 0,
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
    const budgetCategory = getCategoryMeta(transaction.category).budgetCategory;
    totals[budgetCategory] += transaction.amount;
  });

  return {
    food: roundAmount(totals.food),
    transport: roundAmount(totals.transport),
    bills: roundAmount(totals.bills),
    health: roundAmount(totals.health),
    shopping: roundAmount(totals.shopping),
    entertainment: roundAmount(totals.entertainment),
    education: roundAmount(totals.education),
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
    const status: BudgetStatus =
      overBy > 0 ? "over" : spent >= limit ? "reached" : percent >= 80 ? "near" : "safe";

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

export function getBudgetOverview(summaries: CategoryBudgetSummary[]): BudgetOverview {
  const totalSpent = roundAmount(summaries.reduce((sum, summary) => sum + summary.spent, 0));
  const limited = summaries.filter((summary) => summary.limit !== null);
  const totalLimit = limited.length > 0 ? roundAmount(limited.reduce((sum, summary) => sum + (summary.limit ?? 0), 0)) : null;

  if (totalLimit === null || totalLimit <= 0) {
    return {
      totalSpent,
      totalLimit: null,
      percent: null,
      remaining: 0,
      overBy: 0,
      status: "unset",
    };
  }

  const percent = (totalSpent / totalLimit) * 100;
  const overBy = totalSpent > totalLimit ? roundAmount(totalSpent - totalLimit) : 0;
  const remaining = totalSpent < totalLimit ? roundAmount(totalLimit - totalSpent) : 0;
  const status: BudgetStatus =
    overBy > 0 ? "over" : totalSpent >= totalLimit ? "reached" : percent >= 80 ? "near" : "safe";

  return {
    totalSpent,
    totalLimit,
    percent,
    remaining,
    overBy,
    status,
  };
}
