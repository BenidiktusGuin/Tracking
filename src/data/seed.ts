import type { Account, CategoryOption, Transaction, Wallet } from "../types/finance";

export const categories: CategoryOption[] = [
  { id: "makan", label: "Food" },
  { id: "transport", label: "Transport" },
  { id: "belanja", label: "Shopping" },
  { id: "lainnya", label: "Other" },
];

const emptyAccounts: Account[] = [
  { id: "cash", name: "Cash", balance: 0 },
  { id: "bank", name: "Bank", balance: 0 },
  { id: "ewallet", name: "E-Wallet", balance: 0 },
];

export function createEmptyAccounts(): Account[] {
  return emptyAccounts.map((account) => ({ ...account }));
}

function minutesAgo(minutes: number): string {
  return new Date(Date.now() - minutes * 60_000).toISOString();
}

function daysAgoAt(daysAgo: number, hours: number, minutes: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString();
}

const seedTransactions: Transaction[] = [
  {
    id: "trx-1",
    title: "Coffee & Snacks",
    type: "expense",
    category: "makan",
    amount: 12.5,
    accountId: "cash",
    createdAt: minutesAgo(8),
  },
  {
    id: "trx-2",
    title: "Transfer to E-Wallet",
    type: "transfer",
    category: null,
    amount: 150,
    accountId: "bank",
    toAccountId: "ewallet",
    createdAt: minutesAgo(75),
  },
  {
    id: "trx-3",
    title: "Project Bonus",
    type: "income",
    category: "lainnya",
    amount: 450,
    accountId: "bank",
    createdAt: minutesAgo(170),
  },
  {
    id: "trx-4",
    title: "Ride Share",
    type: "expense",
    category: "transport",
    amount: 8.75,
    accountId: "ewallet",
    createdAt: minutesAgo(300),
  },
  {
    id: "trx-5",
    title: "Groceries",
    type: "expense",
    category: "belanja",
    amount: 24.3,
    accountId: "ewallet",
    createdAt: minutesAgo(480),
  },
  {
    id: "trx-6",
    title: "Monthly Groceries",
    type: "expense",
    category: "belanja",
    amount: 180,
    accountId: "bank",
    createdAt: daysAgoAt(1, 19, 10),
  },
  {
    id: "trx-7",
    title: "Freelance Project",
    type: "income",
    category: "lainnya",
    amount: 1750,
    accountId: "bank",
    createdAt: daysAgoAt(2, 13, 45),
  },
  {
    id: "trx-8",
    title: "Electricity Bill",
    type: "expense",
    category: "lainnya",
    amount: 85,
    accountId: "bank",
    createdAt: daysAgoAt(3, 20, 15),
  },
  {
    id: "trx-9",
    title: "Monthly Salary",
    type: "income",
    category: "lainnya",
    amount: 3000,
    accountId: "bank",
    createdAt: daysAgoAt(4, 8, 5),
  },
  {
    id: "trx-10",
    title: "Dinner",
    type: "expense",
    category: "makan",
    amount: 42.5,
    accountId: "ewallet",
    createdAt: daysAgoAt(5, 18, 30),
  },
  {
    id: "trx-11",
    title: "Item Sale",
    type: "income",
    category: "lainnya",
    amount: 65,
    accountId: "cash",
    createdAt: daysAgoAt(6, 10, 20),
  },
  {
    id: "trx-12",
    title: "Motorcycle Service",
    type: "expense",
    category: "transport",
    amount: 120,
    accountId: "cash",
    createdAt: daysAgoAt(8, 16, 40),
  },
  {
    id: "trx-13",
    title: "Design Project",
    type: "income",
    category: "lainnya",
    amount: 2500,
    accountId: "bank",
    createdAt: daysAgoAt(9, 11, 0),
  },
  {
    id: "trx-14",
    title: "Kitchen Supplies",
    type: "expense",
    category: "belanja",
    amount: 320,
    accountId: "bank",
    createdAt: daysAgoAt(10, 19, 25),
  },
  {
    id: "trx-15",
    title: "Internet Subscription",
    type: "expense",
    category: "lainnya",
    amount: 60,
    accountId: "bank",
    createdAt: daysAgoAt(12, 12, 15),
  },
];

const sortedTransactions: Transaction[] = seedTransactions.sort(
  (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
);

export const seedWallet: Wallet = {
  id: "wallet-personal",
  name: "Personal",
  currency: "USD",
  accounts: [
    { id: "cash", name: "Cash", balance: 450 },
    { id: "bank", name: "Bank", balance: 8750 },
    { id: "ewallet", name: "E-Wallet", balance: 1250 },
  ],
  transactions: sortedTransactions,
};
