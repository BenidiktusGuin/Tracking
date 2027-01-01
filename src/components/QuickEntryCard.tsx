import { useState } from "react";
import type { ChangeEvent } from "react";
import { Car, Minus, MoreHorizontal, Pencil, Plus, ShoppingBag, UtensilsCrossed } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { categories } from "../data/seed";
import type { Account, CategoryId, TransactionInput } from "../types/finance";
import {
  formatDigits,
  formatTimestamp,
  fromDateTimeLocal,
  parseDigits,
  toDateTimeLocal,
} from "../utils/format";
import { playExpenseSfx, playIncomeSfx } from "../utils/sfx";

const categoryIcons: Record<CategoryId, LucideIcon> = {
  makan: UtensilsCrossed,
  transport: Car,
  belanja: ShoppingBag,
  lainnya: MoreHorizontal,
};

interface QuickEntryCardProps {
  activeAccount: Account;
  onAddTransaction: (input: TransactionInput) => boolean;
}

export default function QuickEntryCard({ activeAccount, onAddTransaction }: QuickEntryCardProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>("makan");
  const [digits, setDigits] = useState("");
  const [createdAt, setCreatedAt] = useState(() => new Date().toISOString());
  const [isEditingDate, setIsEditingDate] = useState(false);

  const displayAmount = formatDigits(digits);

  const handleAmountChange = (event: ChangeEvent<HTMLInputElement>) => {
    setDigits(parseDigits(event.target.value));
  };

  const handleSave = (type: "expense" | "income") => {
    const amount = Number(digits || "0");
    if (amount <= 0) return;
    const category = categories.find((option) => option.id === selectedCategory);
    const saved = onAddTransaction({
      title: category?.label ?? "Lainnya",
      type,
      category: selectedCategory,
      amount,
      accountId: activeAccount.id,
      createdAt,
    });
    if (!saved) return;
    setDigits("");
    if (type === "income") {
      playIncomeSfx();
    } else {
      playExpenseSfx();
    }
  };

  return (
    <section className="min-w-0 rounded-3xl bg-[#c7ff3d] p-5 text-black sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className="text-lg font-bold tracking-tight sm:text-xl">Catat Cepat</h2>

        {isEditingDate ? (
          <input
            type="datetime-local"
            autoFocus
            aria-label="Tanggal dan jam transaksi"
            value={toDateTimeLocal(createdAt)}
            onChange={(event) => {
              if (!event.target.value) return;
              setCreatedAt(fromDateTimeLocal(event.target.value));
            }}
            onBlur={() => setIsEditingDate(false)}
            className="w-[178px] rounded-lg bg-black/[0.06] px-2 py-1 text-xs font-medium text-black outline-none [color-scheme:light] sm:w-[200px] sm:text-sm"
          />
        ) : (
          <button
            type="button"
            aria-label="Ubah tanggal dan jam"
            onClick={() => setIsEditingDate(true)}
            className="flex shrink-0 items-center gap-1.5 rounded-full px-1 py-0.5 text-xs font-medium text-black/65 transition-transform duration-100 ease-out active:scale-105 sm:text-sm"
          >
            <span>{formatTimestamp(new Date(createdAt))}</span>
            <Pencil size={13} strokeWidth={2.4} />
          </button>
        )}
      </div>

      <div className="mt-4 flex items-baseline gap-2">
        <span className="text-4xl font-bold leading-none tracking-tight sm:text-5xl">Rp</span>
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          aria-label="Nominal transaksi"
          placeholder="0"
          value={displayAmount}
          onChange={handleAmountChange}
          className="w-full min-w-0 bg-transparent p-0 text-4xl font-bold leading-none tracking-tight text-black outline-none placeholder:text-black/35 sm:text-5xl"
        />
      </div>

      <div className="mt-5 flex flex-wrap gap-2.5">
        {categories.map((category) => {
          const Icon = categoryIcons[category.id];
          const selected = category.id === selectedCategory;
          return (
            <button
              key={category.id}
              type="button"
              aria-pressed={selected}
              onClick={() => setSelectedCategory(category.id)}
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-transform duration-100 ease-out active:scale-105 sm:text-sm ${
                selected
                  ? "border-[#11120f] bg-[#11120f] text-[#c7ff3d]"
                  : "border-black/15 bg-black/[0.04] text-black/75 hover:bg-black/[0.08]"
              }`}
            >
              <Icon size={15} strokeWidth={2.2} />
              <span>{category.label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => handleSave("expense")}
          className="flex items-center justify-center gap-2 rounded-full bg-[#ff4f5e] px-4 py-3.5 text-sm font-semibold text-white transition-transform duration-100 ease-out active:scale-105 sm:text-base"
        >
          <Minus size={18} strokeWidth={2.5} />
          <span>Pengeluaran</span>
        </button>
        <button
          type="button"
          onClick={() => handleSave("income")}
          className="flex items-center justify-center gap-2 rounded-full bg-[#11120f] px-4 py-3.5 text-sm font-semibold text-white transition-transform duration-100 ease-out active:scale-105 sm:text-base"
        >
          <Plus size={18} strokeWidth={2.5} />
          <span>Pemasukan</span>
        </button>
      </div>
    </section>
  );
}
