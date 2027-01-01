export type TransactionType = "income" | "expense" | "transfer";

export type AccountId = "cash" | "bank" | "ewallet";

export type CategoryId = "makan" | "transport" | "belanja" | "lainnya";

export type CashflowPeriod = "thisWeek" | "lastWeek";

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
  time: string;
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
