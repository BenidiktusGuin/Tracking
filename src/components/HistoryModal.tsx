import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRightLeft, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import EditTransactionModal from "./EditTransactionModal";
import type {
  Account,
  AccountId,
  Currency,
  Transaction,
  TransactionType,
  TransactionUpdate,
} from "../types/finance";
import { getCategoryMeta } from "../utils/categories";
import { formatCurrency, formatDateHeading, formatDateKey, formatTime } from "../utils/format";

function getAccountName(accounts: Account[], accountId: AccountId): string {
  return accounts.find((account) => account.id === accountId)?.name ?? "";
}

function getIcon(transaction: Transaction): LucideIcon {
  if (transaction.type === "transfer") return ArrowRightLeft;
  return getCategoryMeta(transaction.category).icon;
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

interface HistoryModalProps {
  transactions: Transaction[];
  accounts: Account[];
  currency: Currency;
  onClose: () => void;
  onUpdateTransaction: (id: string, updates: TransactionUpdate) => boolean;
  onDeleteTransaction: (id: string) => void;
}

export default function HistoryModal({
  transactions,
  accounts,
  currency,
  onClose,
  onUpdateTransaction,
  onDeleteTransaction,
}: HistoryModalProps) {
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const groups = useMemo(() => {
    const sorted = transactions
      .map((transaction, index) => {
        const time = new Date(transaction.createdAt).getTime();
        return {
          transaction,
          index,
          time: Number.isFinite(time) ? time : Number.NEGATIVE_INFINITY,
        };
      })
      .sort((a, b) => {
        if (a.time === b.time) return a.index - b.index;
        return b.time - a.time;
      })
      .map((item) => item.transaction);
    const result: Array<{ key: string; heading: string; items: Transaction[] }> = [];
    sorted.forEach((transaction) => {
      const key = formatDateKey(transaction.createdAt);
      const last = result[result.length - 1];
      if (last && last.key === key) {
        last.items.push(transaction);
      } else {
        result.push({ key, heading: formatDateHeading(transaction.createdAt), items: [transaction] });
      }
    });
    return result;
  }, [transactions]);

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="history-modal-title"
          className="flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#141512] shadow-2xl sm:max-w-lg"
        >
          <div className="flex items-center justify-between gap-3 px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
            <div className="min-w-0">
              <h2 id="history-modal-title" className="text-lg font-semibold tracking-tight text-white sm:text-xl">
                All History
              </h2>
              <p className="mt-1 text-xs text-white/45">
                {transactions.length} {transactions.length === 1 ? "transaction" : "transactions"}
              </p>
            </div>
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white/55 transition-transform duration-100 ease-out hover:bg-white/5 hover:text-white active:scale-105"
            >
              <X size={18} />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 sm:px-6 sm:pb-6">
            {groups.length === 0 ? (
              <p className="text-sm text-white/40">No transactions yet.</p>
            ) : (
              groups.map((group) => (
                <div key={group.key} className="mt-5 first:mt-0">
                  <h3 className="sticky top-0 z-10 bg-[#141512] py-2.5 text-xs font-semibold text-white/45">
                    {group.heading}
                  </h3>
                  <ul className="divide-y divide-white/[0.05]">
                    {group.items.map((transaction) => {
                      const Icon = getIcon(transaction);
                      const meta = transaction.type === "transfer" ? null : getCategoryMeta(transaction.category);
                      return (
                        <li key={transaction.id}>
                          <button
                            type="button"
                            onClick={() => setEditingTransaction(transaction)}
                            className="flex w-full items-center gap-3.5 py-3.5 text-left transition-transform duration-100 ease-out active:scale-105 sm:gap-4"
                          >
                            <span
                              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/[0.06] bg-white/[0.05] text-white/75"
                              style={meta ? { backgroundColor: `${meta.color}1f`, color: meta.color } : undefined}
                            >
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
                </div>
              ))
            )}
          </div>
        </div>
      </div>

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
    </>
  );
}
