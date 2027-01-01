import type { Account, CategoryOption, Transaction } from "../types/finance";

export const accounts: Account[] = [
  { id: "cash", name: "Tunai", balance: 1_200_000 },
  { id: "bank", name: "Bank", balance: 8_700_000 },
  { id: "ewallet", name: "E-Wallet", balance: 2_550_000 },
];

export const categories: CategoryOption[] = [
  { id: "makan", label: "Makan" },
  { id: "transport", label: "Transport" },
  { id: "belanja", label: "Belanja" },
  { id: "lainnya", label: "Lainnya" },
];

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
    title: "Kopi & Cemilan",
    type: "expense",
    category: "makan",
    amount: 35_000,
    accountId: "cash",
    createdAt: minutesAgo(8),
  },
  {
    id: "trx-2",
    title: "Transfer ke E-Wallet",
    type: "transfer",
    category: null,
    amount: 150_000,
    accountId: "bank",
    toAccountId: "ewallet",
    createdAt: minutesAgo(75),
  },
  {
    id: "trx-3",
    title: "Bonus Proyek",
    type: "income",
    category: "lainnya",
    amount: 450_000,
    accountId: "bank",
    createdAt: minutesAgo(170),
  },
  {
    id: "trx-4",
    title: "Ojek Online",
    type: "expense",
    category: "transport",
    amount: 18_000,
    accountId: "ewallet",
    createdAt: minutesAgo(300),
  },
  {
    id: "trx-5",
    title: "Belanja Harian",
    type: "expense",
    category: "belanja",
    amount: 42_000,
    accountId: "ewallet",
    createdAt: minutesAgo(480),
  },
  {
    id: "trx-6",
    title: "Belanja Bulanan",
    type: "expense",
    category: "belanja",
    amount: 320_000,
    accountId: "bank",
    createdAt: daysAgoAt(1, 19, 10),
  },
  {
    id: "trx-7",
    title: "Proyek Freelance",
    type: "income",
    category: "lainnya",
    amount: 1_750_000,
    accountId: "bank",
    createdAt: daysAgoAt(2, 13, 45),
  },
  {
    id: "trx-8",
    title: "Tagihan Listrik",
    type: "expense",
    category: "lainnya",
    amount: 425_000,
    accountId: "bank",
    createdAt: daysAgoAt(3, 20, 15),
  },
  {
    id: "trx-9",
    title: "Gaji Bulanan",
    type: "income",
    category: "lainnya",
    amount: 3_000_000,
    accountId: "bank",
    createdAt: daysAgoAt(4, 8, 5),
  },
  {
    id: "trx-10",
    title: "Makan Malam",
    type: "expense",
    category: "makan",
    amount: 85_000,
    accountId: "ewallet",
    createdAt: daysAgoAt(5, 18, 30),
  },
  {
    id: "trx-11",
    title: "Penjualan Barang",
    type: "income",
    category: "lainnya",
    amount: 350_000,
    accountId: "cash",
    createdAt: daysAgoAt(6, 10, 20),
  },
  {
    id: "trx-12",
    title: "Servis Motor",
    type: "expense",
    category: "transport",
    amount: 620_000,
    accountId: "cash",
    createdAt: daysAgoAt(8, 16, 40),
  },
  {
    id: "trx-13",
    title: "Proyek Desain",
    type: "income",
    category: "lainnya",
    amount: 2_500_000,
    accountId: "bank",
    createdAt: daysAgoAt(9, 11, 0),
  },
  {
    id: "trx-14",
    title: "Belanja Dapur",
    type: "expense",
    category: "belanja",
    amount: 1_200_000,
    accountId: "bank",
    createdAt: daysAgoAt(10, 19, 25),
  },
  {
    id: "trx-15",
    title: "Langganan Internet",
    type: "expense",
    category: "lainnya",
    amount: 400_000,
    accountId: "bank",
    createdAt: daysAgoAt(12, 12, 15),
  },
];

export const transactions: Transaction[] = seedTransactions.sort(
  (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
);
