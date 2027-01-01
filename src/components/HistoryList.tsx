import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRightLeft, Car, ChevronRight, MoreHorizontal, ShoppingBag, UtensilsCrossed } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import EditTransactionModal from "./EditTransactionModal";
import HistoryModal from "./HistoryModal";
import type {
  Account,
  AccountId,
  CategoryId,
  Currency,
  Transaction,
  TransactionType,
  TransactionUpdate,
} from "../types/finance";
import { formatCurrency, formatDateKey, formatTime } from "../utils/format";

const categoryIcons: Record<CategoryId, LucideIcon> = {
  makan: UtensilsCrossed,
  transport: Car,
  belanja: ShoppingBag,
  lainnya: MoreHorizontal,
};

const DASHBOARD_LIMIT = 4;

function getAccountName(accounts: Account[], accountId: AccountId): string {
  return accounts.find((account) => account.id === accountId)?.name ?? "";
}

function getIcon(transaction: Transaction): LucideIcon {
  if (transaction.type === "transfer") return ArrowRightLeft;
  return categoryIcons[transaction.category ?? "lainnya"];
}

function getSubtitle(transaction: Transaction, accounts: Account[]): string {
  const time = formatTime(transaction.createdAt);
  if (transaction.type === "transfer" && transaction.toAccountId) {
    return `${time} • ${getAccountName(accounts, transaction.accountId)} → ${getAccountName(accounts, transaction.toAccountId)}`;
  }
  return `${time} • ${getAccountName(accounts, transaction.accountId)}`;
}

function getAmountClass(type: TransactionType): string {
  if (type === "expense") return "text-[#ff4f5e]";
  if (type === "income") return "text-[#c7ff3d]";
  return "text-white/85";
}

function getAmountText(transaction: Transaction, currency: Currency): string {
  const formatted = formatCurrency(transaction.amount, currency);
  if (transaction.type === "expense") return `-${formatted}`;
  if (transaction.type === "income") return `+${formatted}`;
  return formatted;
}

interface HistoryListProps {
  transactions: Transaction[];
  accounts: Account[];
  currency: Currency;
  onUpdateTransaction: (id: string, updates: TransactionUpdate) => boolean;
  onDeleteTransaction: (id: string) => void;
}

export default function HistoryList({
  transactions,
  accounts,
  currency,
  onUpdateTransaction,
  onDeleteTransaction,
}: HistoryListProps) {
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const sortedTransactions = useMemo(
    () =>
      transactions
        .map((transaction, index) => ({
          transaction,
          index,
          time: new Date(transaction.createdAt).getTime(),
        }))
        .sort((a, b) => b.time - a.time || a.index - b.index)
        .map((item) => item.transaction),
    [transactions],
  );

  const visibleTransactions = useMemo(() => {
    const todayKey = formatDateKey(new Date());
    const today: Transaction[] = [];
    const others: Transaction[] = [];
    sortedTransactions.forEach((transaction) => {
      if (formatDateKey(transaction.createdAt) === todayKey) {
        if (today.length < DASHBOARD_LIMIT) today.push(transaction);
      } else {
        others.push(transaction);
      }
    });
    return [...today, ...others].slice(0, DASHBOARD_LIMIT);
  }, [sortedTransactions]);

  return (
    <section className="min-w-0 rounded-3xl border border-white/[0.06] bg-[#141512] p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-white sm:text-xl">History</h2>

        {sortedTransactions.length > 0 && (
          <button
            type="button"
            onClick={() => setIsHistoryOpen(true)}
            className="flex shrink-0 items-center gap-1 rounded-full border border-white/10 px-3 py-1.5 text-xs font-semibold text-white/75 transition-transform duration-100 ease-out hover:bg-white/5 hover:text-white active:scale-105"
          >
            <span>See All</span>
            <ChevronRight size={14} strokeWidth={2.4} />
          </button>
        )}
      </div>

      {visibleTransactions.length === 0 ? (
        <p className="mt-4 text-sm text-white/40">No transactions yet.</p>
      ) : (
        <ul className="mt-4 divide-y divide-white/[0.05] [&>li:first-child>button]:pt-1 [&>li:last-child>button]:pb-0">
          {visibleTransactions.map((transaction) => {
            const Icon = getIcon(transaction);
            return (
              <li key={transaction.id}>
                <button
                  type="button"
                  onClick={() => setEditingTransaction(transaction)}
                  className="flex w-full items-center gap-3.5 py-3.5 text-left transition-transform duration-100 ease-out active:scale-105 sm:gap-4"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/[0.06] bg-white/[0.05] text-white/75">
                    <Icon size={18} strokeWidth={1.9} />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-white sm:text-[15px]">
                      {transaction.title}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-white/45">
                      {getSubtitle(transaction, accounts)}
                    </span>
                  </span>

                  <span
                    className={`shrink-0 text-sm font-semibold tabular-nums sm:text-[15px] ${getAmountClass(transaction.type)}`}
                  >
                    {getAmountText(transaction, currency)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {editingTransaction &&
        createPortal(
          <EditTransactionModal
            transaction={editingTransaction}
            accounts={accounts}
            currency={currency}
            onClose={() => setEditingTransaction(null)}
            onUpdate={onUpdateTransaction}
            onDelete={onDeleteTransaction}
          />,
          document.body,
        )}

      {isHistoryOpen &&
        createPortal(
          <HistoryModal
            transactions={sortedTransactions}
            accounts={accounts}
            currency={currency}
            onClose={() => setIsHistoryOpen(false)}
            onUpdateTransaction={onUpdateTransaction}
            onDeleteTransaction={onDeleteTransaction}
          />,
          document.body,
        )}
    </section>
  );
}
