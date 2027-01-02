export type TransactionType = "income" | "expense" | "transfer";

export type AccountId = "cash" | "bank" | "ewallet";

export type CategoryId =
  | "makan"
  | "transport"
  | "bills"
  | "health"
  | "belanja"
  | "entertainment"
  | "education"
  | "lainnya";

export type BudgetCategory =
  | "food"
  | "transport"
  | "bills"
  | "health"
  | "shopping"
  | "entertainment"
  | "education"
  | "other";

export type Budgets = Partial<Record<BudgetCategory, number>>;

export type CashflowPeriod = "thisWeek" | "thisMonth" | "thisYear";

export type Currency = "USD" | "IDR" | "EUR";

export interface Account {
  id: AccountId;
  name: string;
  balance: number;
}

export interface Transaction {
  id: string;
  title: string;
  type: TransactionType;
  category: CategoryId | null;
  amount: number;
  accountId: AccountId;
  toAccountId?: AccountId;
  createdAt: string;
}

export interface Wallet {
  id: string;
  name: string;
  currency: Currency;
  accounts: Account[];
  transactions: Transaction[];
  budgets?: Budgets;
}

export interface TransactionInput {
  title: string;
  type: "income" | "expense";
  category: CategoryId;
  amount: number;
  accountId: AccountId;
  createdAt: string;
}

export interface TransactionUpdate {
  title: string;
  category: CategoryId | null;
  amount: number;
  accountId: AccountId;
  toAccountId?: AccountId;
  createdAt: string;
}

export interface TransferInput {
  amount: number;
  fromAccountId: AccountId;
  toAccountId: AccountId;
  createdAt: string;
}

export interface CashflowPoint {
  day: string;
  income: number;
  expense: number;
}

export interface CategoryOption {
  id: CategoryId;
  label: string;
}
