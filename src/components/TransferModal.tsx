import { useState } from "react";
import type { FormEvent } from "react";
import { X } from "lucide-react";
import type { Account, AccountId, TransferInput } from "../types/finance";
import { formatDigits, fromDateTimeLocal, parseDigits, toDateTimeLocal } from "../utils/format";

interface TransferModalProps {
  accounts: Account[];
  initialFromAccountId: AccountId;
  onClose: () => void;
  onTransfer: (input: TransferInput) => boolean;
}

const fieldClass =
  "w-full rounded-xl border border-white/10 bg-[#0b0c0a] px-3.5 py-2.5 text-sm text-white outline-none transition-colors placeholder:text-white/25 focus:border-white/30";
const labelClass = "mb-1.5 block text-xs font-medium text-white/50";

export default function TransferModal({
  accounts,
  initialFromAccountId,
  onClose,
  onTransfer,
}: TransferModalProps) {
  const [fromAccountId, setFromAccountId] = useState<AccountId>(initialFromAccountId);
  const [toAccountId, setToAccountId] = useState<AccountId>(
    () => accounts.find((account) => account.id !== initialFromAccountId)?.id ?? initialFromAccountId,
  );
  const [digits, setDigits] = useState("");
  const [createdAt, setCreatedAt] = useState(() => new Date().toISOString());
  const [error, setError] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const amount = Number(digits || "0");
    if (fromAccountId === toAccountId) {
      setError("Rekening asal dan tujuan harus berbeda.");
      return;
    }
    if (amount <= 0) {
      setError("Nominal harus lebih dari 0.");
      return;
    }
    const saved = onTransfer({ amount, fromAccountId, toAccountId, createdAt });
    if (!saved) {
      setError("Transfer gagal disimpan.");
      return;
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="transfer-modal-title"
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-3xl border border-white/10 bg-[#141512] p-5 shadow-2xl sm:p-6"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="transfer-modal-title" className="text-lg font-semibold tracking-tight text-white sm:text-xl">
            Transfer
          </h2>
          <button
            type="button"
            aria-label="Tutup"
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white/55 transition-transform duration-100 ease-out hover:bg-white/5 hover:text-white active:scale-105"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="transfer-from" className={labelClass}>
              Dari Rekening
            </label>
            <select
              id="transfer-from"
              value={fromAccountId}
              onChange={(event) => {
                const next = event.target.value as AccountId;
                setFromAccountId(next);
                if (next === toAccountId) {
                  const fallback = accounts.find((account) => account.id !== next);
                  if (fallback) setToAccountId(fallback.id);
                }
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
            <label htmlFor="transfer-to" className={labelClass}>
              Ke Rekening
            </label>
            <select
              id="transfer-to"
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

          <div>
            <label htmlFor="transfer-amount" className={labelClass}>
              Nominal
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0b0c0a] px-3.5 py-2.5 transition-colors focus-within:border-white/30">
              <span className="text-sm font-semibold text-white/45">Rp</span>
              <input
                id="transfer-amount"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                placeholder="0"
                value={formatDigits(digits)}
                onChange={(event) => {
                  setDigits(parseDigits(event.target.value));
                  setError("");
                }}
                className="w-full min-w-0 bg-transparent text-lg font-semibold text-white outline-none placeholder:text-white/25"
              />
            </div>
          </div>

          <div>
            <label htmlFor="transfer-date" className={labelClass}>
              Tanggal & Jam
            </label>
            <input
              id="transfer-date"
              type="datetime-local"
              value={toDateTimeLocal(createdAt)}
              onChange={(event) => {
                if (!event.target.value) return;
                setCreatedAt(fromDateTimeLocal(event.target.value));
                setError("");
              }}
              className={fieldClass}
            />
          </div>

          {error && <p className="text-xs font-medium text-[#ff4f5e]">{error}</p>}

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-white/10 px-4 py-3 text-sm font-semibold text-white transition-transform duration-100 ease-out active:scale-105"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#f4f6ee] px-4 py-3 text-sm font-semibold text-[#0b0c0a] transition-transform duration-100 ease-out active:scale-105"
            >
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
