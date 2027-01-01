import { useCallback, useEffect, useMemo, useState } from "react";
import { accounts as seedAccounts, transactions as seedTransactions } from "../data/seed";
import type {
  Account,
  AccountId,
  Transaction,
  TransactionInput,
  TransactionUpdate,
  TransferInput,
} from "../types/finance";

const STORAGE_KEY = "keuangan-simpel:finance:v1";

const ACCOUNT_IDS: AccountId[] = ["cash", "bank", "ewallet"];

interface StoredFinance {
  accounts: Account[];
  transactions: Transaction[];
}

function isAccountId(value: unknown): value is AccountId {
  return value === "cash" || value === "bank" || value === "ewallet";
}

function isCategoryId(value: unknown): boolean {
  return value === "makan" || value === "transport" || value === "belanja" || value === "lainnya";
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

function sortTransactions(transactions: Transaction[]): Transaction[] {
  return transactions
    .map((transaction, index) => ({
      transaction,
      index,
      time: new Date(transaction.createdAt).getTime(),
    }))
    .sort((a, b) => b.time - a.time || a.index - b.index)
    .map((item) => item.transaction);
}

function cloneSeed(): StoredFinance {
  return {
    accounts: seedAccounts.map((account) => ({ ...account })),
    transactions: sortTransactions(seedTransactions.map((transaction) => ({ ...transaction }))),
  };
}

function loadInitialState(): StoredFinance {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (typeof parsed === "object" && parsed !== null) {
        const stored = parsed as Partial<StoredFinance>;
        if (
          Array.isArray(stored.accounts) &&
          Array.isArray(stored.transactions) &&
          stored.accounts.length === seedAccounts.length &&
          stored.accounts.every(isAccount) &&
          stored.transactions.every(isTransaction) &&
          ACCOUNT_IDS.every((id) => (stored.accounts as Account[]).some((account) => account.id === id))
        ) {
          return {
            accounts: stored.accounts as Account[],
            transactions: sortTransactions(stored.transactions as Transaction[]),
          };
        }
      }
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
    return balance === account.balance ? account : { ...account, balance };
  });
}

export function useFinanceStore() {
  const [state, setState] = useState<StoredFinance>(loadInitialState);
  const [activeAccountId, setActiveAccountId] = useState<AccountId>("cash");

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      return;
    }
  }, [state]);

  const totalBalance = useMemo(
    () => state.accounts.reduce((total, account) => total + account.balance, 0),
    [state.accounts],
  );

  const addTransaction = useCallback((input: TransactionInput): boolean => {
    const amount = Math.floor(input.amount);
    if (!Number.isFinite(amount) || amount <= 0 || !isAccountId(input.accountId)) return false;
    const transaction: Transaction = {
      id: createId(),
      title: input.title.trim() || "Tanpa Judul",
      type: input.type,
      category: input.category,
      amount,
      accountId: input.accountId,
      createdAt: normalizeDate(input.createdAt),
    };
    setState((current) => ({
      accounts: applyEffect(current.accounts, transaction, 1),
      transactions: sortTransactions([transaction, ...current.transactions]),
    }));
    return true;
  }, []);

  const updateTransaction = useCallback((id: string, updates: TransactionUpdate): boolean => {
    const amount = Math.floor(updates.amount);
    if (!Number.isFinite(amount) || amount <= 0 || !isAccountId(updates.accountId)) return false;
    setState((current) => {
      const existing = current.transactions.find((transaction) => transaction.id === id);
      if (!existing) return current;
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
      const reverted = applyEffect(current.accounts, existing, -1);
      return {
        accounts: applyEffect(reverted, updated, 1),
        transactions: sortTransactions(
          current.transactions.map((transaction) => (transaction.id === id ? updated : transaction)),
        ),
      };
    });
    return true;
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setState((current) => {
      const existing = current.transactions.find((transaction) => transaction.id === id);
      if (!existing) return current;
      return {
        accounts: applyEffect(current.accounts, existing, -1),
        transactions: current.transactions.filter((transaction) => transaction.id !== id),
      };
    });
  }, []);

  const transferBalance = useCallback((input: TransferInput): boolean => {
    const amount = Math.floor(input.amount);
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
      const destinationName =
        current.accounts.find((account) => account.id === input.toAccountId)?.name ?? "Rekening";
      const transaction: Transaction = {
        id: createId(),
        title: `Transfer ke ${destinationName}`,
        type: "transfer",
        category: null,
        amount,
        accountId: input.fromAccountId,
        toAccountId: input.toAccountId,
        createdAt: normalizeDate(input.createdAt),
      };
      return {
        accounts: applyEffect(current.accounts, transaction, 1),
        transactions: sortTransactions([transaction, ...current.transactions]),
      };
    });
    return true;
  }, []);

  return {
    accounts: state.accounts,
    transactions: state.transactions,
    totalBalance,
    activeAccountId,
    setActiveAccountId,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    transferBalance,
  };
}

export type FinanceStore = ReturnType<typeof useFinanceStore>;
