import { useState } from "react";
import type { FormEvent } from "react";
import { Trash2, X } from "lucide-react";
import DateTimePicker from "./DateTimePicker";
import { categories } from "../data/seed";
import type { Account, AccountId, CategoryId, Currency, Transaction, TransactionUpdate } from "../types/finance";
import {
  allowsDecimal,
  amountInputToNumber,
  formatAmountInput,
  getCurrencySymbol,
  parseAmountInput,
} from "../utils/format";

interface EditTransactionModalProps {
  transaction: Transaction;
  accounts: Account[];
  currency: Currency;
  onClose: () => void;
  onUpdate: (id: string, updates: TransactionUpdate) => boolean;
  onDelete: (id: string) => void;
}

const fieldClass =
  "w-full rounded-xl border border-white/10 bg-[#0b0c0a] px-3.5 py-2.5 text-sm text-white outline-none transition-colors placeholder:text-white/25 focus:border-white/30";
const labelClass = "mb-1.5 block text-xs font-medium text-white/50";

export default function EditTransactionModal({
  transaction,
  accounts,
  currency,
  onClose,
  onUpdate,
  onDelete,
}: EditTransactionModalProps) {
  const isTransfer = transaction.type === "transfer";
  const [title, setTitle] = useState(transaction.title);
  const [amountInput, setAmountInput] = useState(() => parseAmountInput(String(transaction.amount), currency));
  const [category, setCategory] = useState<CategoryId>(transaction.category ?? "lainnya");
  const [accountId, setAccountId] = useState<AccountId>(transaction.accountId);
  const [toAccountId, setToAccountId] = useState<AccountId>(
    () =>
      transaction.toAccountId ??
      accounts.find((account) => account.id !== transaction.accountId)?.id ??
      transaction.accountId,
  );
  const [createdAt, setCreatedAt] = useState(transaction.createdAt);
  const [error, setError] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const amount = amountInputToNumber(amountInput);
    if (amount <= 0) {
      setError("Amount must be greater than 0.");
      return;
    }
    if (isTransfer && accountId === toAccountId) {
      setError("From and to accounts must be different.");
      return;
    }
    const saved = onUpdate(transaction.id, {
      title,
      category: isTransfer ? null : category,
      amount,
      accountId,
      toAccountId: isTransfer ? toAccountId : undefined,
      createdAt,
    });
    if (!saved) {
      setError("Failed to save changes.");
      return;
    }
    onClose();
  };

  const handleDelete = () => {
    onDelete(transaction.id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-transaction-title"
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl border border-white/10 bg-[#141512] p-5 shadow-2xl sm:p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="edit-transaction-title" className="text-lg font-semibold tracking-tight text-white sm:text-xl">
            Edit Transaction
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white/55 transition-transform duration-100 ease-out hover:bg-white/5 hover:text-white active:scale-105"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="edit-title" className={labelClass}>
              Title
            </label>
            <input
              id="edit-title"
              type="text"
              autoComplete="off"
              placeholder="Transaction title"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                setError("");
              }}
              className={fieldClass}
            />
          </div>

          <div>
            <label htmlFor="edit-amount" className={labelClass}>
              Amount
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0b0c0a] px-3.5 py-2.5 transition-colors focus-within:border-white/30">
              <span className="text-sm font-semibold text-white/45">{getCurrencySymbol(currency)}</span>
              <input
                id="edit-amount"
                type="text"
                inputMode={allowsDecimal(currency) ? "decimal" : "numeric"}
                autoComplete="off"
                placeholder="0"
                value={formatAmountInput(amountInput, currency)}
                onChange={(event) => {
                  setAmountInput(parseAmountInput(event.target.value, currency));
                  setError("");
                }}
                className="w-full min-w-0 bg-transparent text-lg font-semibold text-white outline-none placeholder:text-white/25"
              />
            </div>
          </div>

          {isTransfer ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="edit-from-account" className={labelClass}>
                  From Account
                </label>
                <select
                  id="edit-from-account"
                  value={accountId}
                  onChange={(event) => {
                    setAccountId(event.target.value as AccountId);
                    setError("");
                  }}
                  className={`${fieldClass} cursor-pointer`}
                >
                  {accounts.map((account) => (
                    <option key={account.id} value={account.id} className="bg-[#141512] text-white">
                      {account.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="edit-to-account" className={labelClass}>
                  To Account
                </label>
                <select
                  id="edit-to-account"
                  value={toAccountId}
                  onChange={(event) => {
                    setToAccountId(event.target.value as AccountId);
                    setError("");
                  }}
                  className={`${fieldClass} cursor-pointer`}
                >
                  {accounts.map((account) => (
                    <option key={account.id} value={account.id} className="bg-[#141512] text-white">
                      {account.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="edit-category" className={labelClass}>
                  Category
                </label>
                <select
                  id="edit-category"
                  value={category}
                  onChange={(event) => {
                    setCategory(event.target.value as CategoryId);
                    setError("");
                  }}
                  className={`${fieldClass} cursor-pointer`}
                >
                  {categories.map((option) => (
                    <option key={option.id} value={option.id} className="bg-[#141512] text-white">
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="edit-account" className={labelClass}>
                  Account
                </label>
                <select
                  id="edit-account"
                  value={accountId}
                  onChange={(event) => {
                    setAccountId(event.target.value as AccountId);
                    setError("");
                  }}
                  className={`${fieldClass} cursor-pointer`}
                >
                  {accounts.map((account) => (
                    <option key={account.id} value={account.id} className="bg-[#141512] text-white">
                      {account.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div>
            <p className={labelClass}>Date &amp; Time</p>
            <DateTimePicker
              value={createdAt}
              onChange={(next) => {
                setCreatedAt(next);
                setError("");
              }}
            />
          </div>

          {error && <p className="text-xs font-medium text-[#ff4f5e]">{error}</p>}

          <div className="space-y-3 pt-1">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-white/10 px-4 py-3 text-sm font-semibold text-white transition-transform duration-100 ease-out active:scale-105"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#f4f6ee] px-4 py-3 text-sm font-semibold text-[#0b0c0a] transition-transform duration-100 ease-out active:scale-105"
              >
                Save
              </button>
            </div>
            <button
              type="button"
              onClick={handleDelete}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-[#ff4f5e]/30 bg-[#ff4f5e]/10 px-4 py-3 text-sm font-semibold text-[#ff4f5e] transition-transform duration-100 ease-out active:scale-105"
            >
              <Trash2 size={16} strokeWidth={2.2} />
              <span>Delete</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
