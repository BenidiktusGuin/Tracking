import type { Account, CategoryOption, Wallet } from "../types/finance";
import { CATEGORY_LIST } from "../utils/categories";

export const categories: CategoryOption[] = CATEGORY_LIST.map(({ id, label }) => ({ id, label }));

const emptyAccounts: Account[] = [
  { id: "cash", name: "Cash", balance: 0 },
  { id: "bank", name: "Bank", balance: 0 },
  { id: "ewallet", name: "E-Wallet", balance: 0 },
];

export function createEmptyAccounts(): Account[] {
  return emptyAccounts.map((account) => ({ ...account }));
}

export const seedWallet: Wallet = {
  id: "wallet-personal",
  name: "Personal",
  currency: "USD",
  accounts: createEmptyAccounts(),
  transactions: [],
  budgets: {},
};
