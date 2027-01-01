import type { Account, CashflowPeriod, CashflowPoint, CategoryOption, Transaction } from "../types/finance";

export const accounts: Account[] = [
  { id: "cash", name: "Tunai", balance: 1_200_000 },
  { id: "bank", name: "Bank", balance: 8_700_000 },
  { id: "ewallet", name: "E-Wallet", balance: 2_550_000 },
];

export const totalBalance = accounts.reduce((total, account) => total + account.balance, 0);

export const categories: CategoryOption[] = [
  { id: "makan", label: "Makan" },
  { id: "transport", label: "Transport" },
  { id: "belanja", label: "Belanja" },
  { id: "lainnya", label: "Lainnya" },
];

export const cashflowByPeriod: Record<CashflowPeriod, CashflowPoint[]> = {
  thisWeek: [
    { day: "Sen", income: 700_000, expense: 250_000 },
    { day: "Sel", income: 1_350_000, expense: 700_000 },
    { day: "Rab", income: 1_550_000, expense: 950_000 },
    { day: "Kam", income: 2_300_000, expense: 1_600_000 },
    { day: "Jum", income: 3_350_000, expense: 2_250_000 },
    { day: "Sab", income: 3_950_000, expense: 2_850_000 },
    { day: "Min", income: 5_200_000, expense: 3_420_000 },
  ],
  lastWeek: [
    { day: "Sen", income: 500_000, expense: 200_000 },
    { day: "Sel", income: 1_100_000, expense: 550_000 },
    { day: "Rab", income: 1_550_000, expense: 850_000 },
    { day: "Kam", income: 2_250_000, expense: 1_400_000 },
    { day: "Jum", income: 2_950_000, expense: 1_950_000 },
    { day: "Sab", income: 3_600_000, expense: 2_450_000 },
    { day: "Min", income: 4_290_000, expense: 2_970_000 },
  ],
};

export const transactions: Transaction[] = [
  {
    id: "trx-1",
    title: "Kopi & Cemilan",
    type: "expense",
    category: "makan",
    amount: 35_000,
    accountId: "cash",
    time: "14:20",
  },
  {
    id: "trx-2",
    title: "Transfer ke E-Wallet",
    type: "transfer",
    category: null,
    amount: 150_000,
    accountId: "bank",
    toAccountId: "ewallet",
    time: "11:15",
  },
  {
    id: "trx-3",
    title: "Bonus Proyek",
    type: "income",
    category: "lainnya",
    amount: 450_000,
    accountId: "bank",
    time: "09:10",
  },
  {
    id: "trx-4",
    title: "Ojek Online",
    type: "expense",
    category: "transport",
    amount: 18_000,
    accountId: "ewallet",
    time: "08:30",
  },
  {
    id: "trx-5",
    title: "Belanja Harian",
    type: "expense",
    category: "belanja",
    amount: 42_000,
    accountId: "ewallet",
    time: "07:15",
  },
];
