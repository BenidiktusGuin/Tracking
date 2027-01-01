import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRightLeft, Car, MoreHorizontal, ShoppingBag, UtensilsCrossed } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import EditTransactionModal from "./EditTransactionModal";
import type { Account, AccountId, CategoryId, Transaction, TransactionType, TransactionUpdate } from "../types/finance";
import { formatRupiah, formatTime } from "../utils/format";

const categoryIcons: Record<CategoryId, LucideIcon> = {
  makan: UtensilsCrossed,
  transport: Car,
  belanja: ShoppingBag,
  lainnya: MoreHorizontal,
};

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

function getAmountText(transaction: Transaction): string {
  if (transaction.type === "expense") return `-${formatRupiah(transaction.amount)}`;
  if (transaction.type === "income") return `+${formatRupiah(transaction.amount)}`;
  return formatRupiah(transaction.amount);
}

interface HistoryListProps {
  transactions: Transaction[];
  accounts: Account[];
  onUpdateTransaction: (id: string, updates: TransactionUpdate) => boolean;
  onDeleteTransaction: (id: string) => void;
}

export default function HistoryList({
  transactions,
  accounts,
  onUpdateTransaction,
  onDeleteTransaction,
}: HistoryListProps) {
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const sortedTransactions = useMemo(
    () => [...transactions].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [transactions],
  );

  return (
    <section className="min-w-0 rounded-3xl border border-white/[0.06] bg-[#141512] p-5 sm:p-6">
      <h2 className="text-lg font-semibold tracking-tight text-white sm:text-xl">Riwayat</h2>

      {sortedTransactions.length === 0 ? (
        <p className="mt-4 text-sm text-white/40">Belum ada transaksi.</p>
      ) : (
        <ul className="mt-4 divide-y divide-white/[0.05] [&>li:first-child>button]:pt-1 [&>li:last-child>button]:pb-0">
          {sortedTransactions.map((transaction) => {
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
                    {getAmountText(transaction)}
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
            onClose={() => setEditingTransaction(null)}
            onUpdate={onUpdateTransaction}
            onDelete={onDeleteTransaction}
          />,
          document.body,
        )}
    </section>
  );
}
