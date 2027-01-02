import { useCallback, useEffect, useMemo, useState } from "react";
import { createEmptyAccounts, seedWallet } from "../data/seed";
import type {
  Account,
  AccountId,
  BudgetCategory,
  Budgets,
  Currency,
  Transaction,
  TransactionInput,
  TransactionUpdate,
  TransferInput,
  Wallet,
} from "../types/finance";

const STORAGE_KEY = "tracking:finance:v3";
const BACKUP_APP = "tracking";
const BACKUP_VERSION = 1;

const ACCOUNT_IDS: AccountId[] = ["cash", "bank", "ewallet"];
const BUDGET_CATEGORIES: BudgetCategory[] = [
  "food",
  "transport",
  "bills",
  "health",
  "shopping",
  "entertainment",
  "education",
  "other",
];

interface StoredFinance {
  wallets: Wallet[];
  activeWalletId: string;
}

interface BackupFile extends StoredFinance {
  app: string;
  version: number;
  exportedAt: string;
}

export interface BackupImportResult {
  ok: boolean;
  error?: string;
}

function isAccountId(value: unknown): value is AccountId {
  return value === "cash" || value === "bank" || value === "ewallet";
}

function isCurrency(value: unknown): value is Currency {
  return value === "USD" || value === "IDR" || value === "EUR";
}

function isCategoryId(value: unknown): boolean {
  return (
    value === "makan" ||
    value === "transport" ||
    value === "bills" ||
    value === "health" ||
    value === "belanja" ||
    value === "entertainment" ||
    value === "education" ||
    value === "lainnya"
  );
}

function isBudgetCategory(value: unknown): value is BudgetCategory {
  return (
    value === "food" ||
    value === "transport" ||
    value === "bills" ||
    value === "health" ||
    value === "shopping" ||
    value === "entertainment" ||
    value === "education" ||
    value === "other"
  );
}

function isBudgets(value: unknown): value is Budgets {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  return Object.entries(value as Record<string, unknown>).every(
    ([key, amount]) =>
      isBudgetCategory(key) &&
      typeof amount === "number" &&
      Number.isFinite(amount) &&
      amount >= 0,
  );
}

function normalizeBudgets(value: unknown): Budgets {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return {};
  const source = value as Record<string, unknown>;
  const budgets: Budgets = {};
  BUDGET_CATEGORIES.forEach((category) => {
    const amount = source[category];
    if (typeof amount === "number" && Number.isFinite(amount) && amount > 0) {
      budgets[category] = Math.round((amount + Number.EPSILON) * 100) / 100;
    }
  });
  return budgets;
}

function isAccount(value: unknown): value is Account {
  if (typeof value !== "object" || value === null) return false;
  const account = value as Partial<Account>;
  return (
    isAccountId(account.id) &&
    typeof account.name === "string" &&
    typeof account.balance === "number" &&
    Number.isFinite(account.balance)
  );
}

function isTransaction(value: unknown): value is Transaction {
  if (typeof value !== "object" || value === null) return false;
  const transaction = value as Partial<Transaction>;
  const validType =
    transaction.type === "income" || transaction.type === "expense" || transaction.type === "transfer";
  const validCategory = transaction.category === null || isCategoryId(transaction.category);
  const validDestination = transaction.toAccountId === undefined || isAccountId(transaction.toAccountId);
  const validDate =
    typeof transaction.createdAt === "string" && !Number.isNaN(new Date(transaction.createdAt).getTime());
  return (
    typeof transaction.id === "string" &&
    typeof transaction.title === "string" &&
    validType &&
    validCategory &&
    typeof transaction.amount === "number" &&
    Number.isFinite(transaction.amount) &&
    isAccountId(transaction.accountId) &&
    validDestination &&
    validDate
  );
}

function isWallet(value: unknown): value is Wallet {
  if (typeof value !== "object" || value === null) return false;
  const wallet = value as Partial<Wallet>;
  return (
    typeof wallet.id === "string" &&
    typeof wallet.name === "string" &&
    isCurrency(wallet.currency) &&
    (wallet.budgets === undefined || isBudgets(wallet.budgets)) &&
    Array.isArray(wallet.accounts) &&
    wallet.accounts.length === ACCOUNT_IDS.length &&
    wallet.accounts.every(isAccount) &&
    ACCOUNT_IDS.every((id) => (wallet.accounts as Account[]).some((account) => account.id === id)) &&
    Array.isArray(wallet.transactions) &&
    wallet.transactions.every(isTransaction)
  );
}

function getTransactionTime(transaction: Transaction): number {
  const time = new Date(transaction.createdAt).getTime();
  return Number.isFinite(time) ? time : Number.NEGATIVE_INFINITY;
}

function sortTransactions(transactions: Transaction[]): Transaction[] {
  return transactions
    .map((transaction, index) => ({
      transaction,
      index,
      time: getTransactionTime(transaction),
    }))
    .sort((a, b) => {
      if (a.time === b.time) return a.index - b.index;
      return b.time - a.time;
    })
    .map((item) => item.transaction);
}

function cloneWallet(wallet: Wallet): Wallet {
  return {
    ...wallet,
    accounts: wallet.accounts.map((account) => ({ ...account })),
    transactions: sortTransactions(wallet.transactions.map((transaction) => ({ ...transaction }))),
    budgets: normalizeBudgets(wallet.budgets),
  };
}

function cloneSeed(): StoredFinance {
  const wallet = cloneWallet(seedWallet);
  return {
    wallets: [wallet],
    activeWalletId: wallet.id,
  };
}

function normalizeStoredFinance(value: unknown): StoredFinance | null {
  if (typeof value !== "object" || value === null) return null;
  const stored = value as Partial<StoredFinance>;
  if (!Array.isArray(stored.wallets) || stored.wallets.length === 0 || !stored.wallets.every(isWallet)) {
    return null;
  }
  const wallets = (stored.wallets as Wallet[]).map(cloneWallet);
  if (new Set(wallets.map((wallet) => wallet.id)).size !== wallets.length) return null;
  const activeWallet = wallets.find((wallet) => wallet.id === stored.activeWalletId) ?? wallets[0];
  return {
    wallets,
    activeWalletId: activeWallet.id,
  };
}

function loadInitialState(): StoredFinance {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = normalizeStoredFinance(JSON.parse(raw) as unknown);
      if (parsed) return parsed;
    }
  } catch {
    return cloneSeed();
  }
  return cloneSeed();
}

function normalizeDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
}

function normalizeAmount(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function applyEffect(accounts: Account[], transaction: Transaction, direction: 1 | -1): Account[] {
  return accounts.map((account) => {
    let balance = account.balance;
    if (transaction.type === "income" && account.id === transaction.accountId) {
      balance += transaction.amount * direction;
    } else if (transaction.type === "expense" && account.id === transaction.accountId) {
      balance -= transaction.amount * direction;
    } else if (transaction.type === "transfer") {
      if (account.id === transaction.accountId) {
        balance -= transaction.amount * direction;
      }
      if (account.id === transaction.toAccountId) {
        balance += transaction.amount * direction;
      }
    }
    const nextBalance = normalizeAmount(balance);
    return nextBalance === account.balance ? account : { ...account, balance: nextBalance };
  });
}

export function useFinanceStore() {
  const [state, setState] = useState<StoredFinance>(loadInitialState);
  const [activeAccountId, setActiveAccountIdState] = useState<AccountId>("cash");

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      return;
    }
  }, [state]);

  const activeWallet = useMemo(
    () => state.wallets.find((wallet) => wallet.id === state.activeWalletId) ?? state.wallets[0],
    [state.wallets, state.activeWalletId],
  );
  const accounts = activeWallet.accounts;
  const transactions = activeWallet.transactions;

  const totalBalance = useMemo(
    () => normalizeAmount(accounts.reduce((total, account) => total + account.balance, 0)),
    [accounts],
  );

  const setActiveAccountId = useCallback((accountId: AccountId) => {
    if (!isAccountId(accountId)) return;
    setActiveAccountIdState(accountId);
  }, []);

  const selectWallet = useCallback(
    (id: string): boolean => {
      if (!state.wallets.some((wallet) => wallet.id === id)) return false;
      if (state.activeWalletId !== id) {
        setState((current) =>
          current.wallets.some((wallet) => wallet.id === id) ? { ...current, activeWalletId: id } : current,
        );
        setActiveAccountIdState("cash");
      }
      return true;
    },
    [state.wallets, state.activeWalletId],
  );

  const createWallet = useCallback((name: string, currency: Currency): boolean => {
    const trimmed = name.trim();
    if (!trimmed || !isCurrency(currency)) return false;
    const wallet: Wallet = {
      id: createId(),
      name: trimmed,
      currency,
      accounts: createEmptyAccounts(),
      transactions: [],
      budgets: {},
    };
    setState((current) => ({
      wallets: [...current.wallets, wallet],
      activeWalletId: wallet.id,
    }));
    setActiveAccountIdState("cash");
    return true;
  }, []);

  const renameWallet = useCallback(
    (id: string, name: string): boolean => {
      const trimmed = name.trim();
      if (!trimmed || !state.wallets.some((wallet) => wallet.id === id)) return false;
      setState((current) => ({
        ...current,
        wallets: current.wallets.map((wallet) => (wallet.id === id ? { ...wallet, name: trimmed } : wallet)),
      }));
      return true;
    },
    [state.wallets],
  );

  const setCategoryBudget = useCallback((category: BudgetCategory, amount: number): void => {
    if (!isBudgetCategory(category)) return;
    const normalized = normalizeAmount(amount);
    setState((current) => {
      const wallet = current.wallets.find((item) => item.id === current.activeWalletId);
      if (!wallet) return current;
      const budgets: Budgets = { ...(wallet.budgets ?? {}) };
      if (normalized <= 0) {
        delete budgets[category];
      } else {
        budgets[category] = normalized;
      }
      return {
        ...current,
        wallets: current.wallets.map((item) =>
          item.id === current.activeWalletId ? { ...item, budgets } : item,
        ),
      };
    });
  }, []);

  const deleteWallet = useCallback(
    (id: string): boolean => {
      if (state.wallets.length <= 1 || !state.wallets.some((wallet) => wallet.id === id)) return false;
      setState((current) => {
        if (current.wallets.length <= 1) return current;
        const remaining = current.wallets.filter((wallet) => wallet.id !== id);
        if (remaining.length === current.wallets.length) return current;
        const activeDeleted = current.activeWalletId === id;
        return {
          wallets: remaining,
          activeWalletId: activeDeleted ? remaining[0].id : current.activeWalletId,
        };
      });
      if (state.activeWalletId === id) setActiveAccountIdState("cash");
      return true;
    },
    [state.wallets, state.activeWalletId],
  );

  const addTransaction = useCallback((input: TransactionInput): boolean => {
    const amount = normalizeAmount(input.amount);
    if (!Number.isFinite(amount) || amount <= 0 || !isAccountId(input.accountId)) return false;
    const transaction: Transaction = {
      id: createId(),
      title: input.title.trim() || "Untitled",
      type: input.type,
      category: input.category,
      amount,
      accountId: input.accountId,
      createdAt: normalizeDate(input.createdAt),
    };
    setState((current) => ({
      ...current,
      wallets: current.wallets.map((wallet) =>
        wallet.id === current.activeWalletId
          ? {
              ...wallet,
              accounts: applyEffect(wallet.accounts, transaction, 1),
              transactions: sortTransactions([transaction, ...wallet.transactions]),
            }
          : wallet,
      ),
    }));
    return true;
  }, []);

  const updateTransaction = useCallback((id: string, updates: TransactionUpdate): boolean => {
    const amount = normalizeAmount(updates.amount);
    if (!Number.isFinite(amount) || amount <= 0 || !isAccountId(updates.accountId)) return false;
    setState((current) => {
      const wallet = current.wallets.find((item) => item.id === current.activeWalletId);
      const existing = wallet?.transactions.find((transaction) => transaction.id === id);
      if (!wallet || !existing) return current;
      if (existing.type === "transfer") {
        if (
          !updates.toAccountId ||
          !isAccountId(updates.toAccountId) ||
          updates.toAccountId === updates.accountId
        ) {
          return current;
        }
      }
      const updated: Transaction = {
        ...existing,
        title: updates.title.trim() || existing.title,
        category: existing.type === "transfer" ? null : updates.category ?? existing.category ?? "lainnya",
        amount,
        accountId: updates.accountId,
        toAccountId: existing.type === "transfer" ? updates.toAccountId : undefined,
        createdAt: normalizeDate(updates.createdAt),
      };
      const reverted = applyEffect(wallet.accounts, existing, -1);
      return {
        ...current,
        wallets: current.wallets.map((item) =>
          item.id === current.activeWalletId
            ? {
                ...item,
                accounts: applyEffect(reverted, updated, 1),
                transactions: sortTransactions(
                  item.transactions.map((transaction) => (transaction.id === id ? updated : transaction)),
                ),
              }
            : item,
        ),
      };
    });
    return true;
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setState((current) => {
      const wallet = current.wallets.find((item) => item.id === current.activeWalletId);
      const existing = wallet?.transactions.find((transaction) => transaction.id === id);
      if (!wallet || !existing) return current;
      return {
        ...current,
        wallets: current.wallets.map((item) =>
          item.id === current.activeWalletId
            ? {
                ...item,
                accounts: applyEffect(item.accounts, existing, -1),
                transactions: item.transactions.filter((transaction) => transaction.id !== id),
              }
            : item,
        ),
      };
    });
  }, []);

  const createBackup = useCallback((): string => {
    const backup: BackupFile = {
      app: BACKUP_APP,
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      wallets: state.wallets,
      activeWalletId: state.activeWalletId,
    };
    return JSON.stringify(backup, null, 2);
  }, [state]);

  const importBackup = useCallback((raw: string): BackupImportResult => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw) as unknown;
    } catch {
      return { ok: false, error: "Invalid JSON backup file." };
    }
    if (typeof parsed !== "object" || parsed === null) {
      return { ok: false, error: "Invalid backup file." };
    }
    const backup = parsed as Partial<BackupFile>;
    if (backup.app !== BACKUP_APP || backup.version !== BACKUP_VERSION) {
      return { ok: false, error: "Unsupported backup file." };
    }
    const restored = normalizeStoredFinance(backup);
    if (!restored) {
      return { ok: false, error: "Backup does not contain valid wallet data." };
    }
    setState(restored);
    setActiveAccountIdState("cash");
    return { ok: true };
  }, []);

  const transferBalance = useCallback((input: TransferInput): boolean => {
    const amount = normalizeAmount(input.amount);
    if (
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !isAccountId(input.fromAccountId) ||
      !isAccountId(input.toAccountId) ||
      input.fromAccountId === input.toAccountId
    ) {
      return false;
    }
    setState((current) => {
      const wallet = current.wallets.find((item) => item.id === current.activeWalletId);
      if (!wallet) return current;
      const destinationName =
        wallet.accounts.find((account) => account.id === input.toAccountId)?.name ?? "Account";
      const transaction: Transaction = {
        id: createId(),
        title: `Transfer to ${destinationName}`,
        type: "transfer",
        category: null,
        amount,
        accountId: input.fromAccountId,
        toAccountId: input.toAccountId,
        createdAt: normalizeDate(input.createdAt),
      };
      return {
        ...current,
        wallets: current.wallets.map((item) =>
          item.id === current.activeWalletId
            ? {
                ...item,
                accounts: applyEffect(item.accounts, transaction, 1),
                transactions: sortTransactions([transaction, ...item.transactions]),
              }
            : item,
        ),
      };
    });
    return true;
  }, []);

  return {
    wallets: state.wallets,
    activeWalletId: activeWallet.id,
    activeWallet,
    accounts,
    transactions,
    totalBalance,
    currency: activeWallet.currency,
    activeAccountId,
    setActiveAccountId,
    selectWallet,
    createWallet,
    renameWallet,
    deleteWallet,
    setCategoryBudget,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    transferBalance,
    createBackup,
    importBackup,
  };
}

export type FinanceStore = ReturnType<typeof useFinanceStore>;
