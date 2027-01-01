import { useMemo, useState } from "react";
import type { ChangeEvent } from "react";
import { Car, Minus, MoreHorizontal, Pencil, Plus, ShoppingBag, UtensilsCrossed } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { categories } from "../data/seed";
import type { CategoryId } from "../types/finance";
import { formatNumber, formatTimestamp } from "../utils/format";

const categoryIcons: Record<CategoryId, LucideIcon> = {
  makan: UtensilsCrossed,
  transport: Car,
  belanja: ShoppingBag,
  lainnya: MoreHorizontal,
};

export default function QuickEntryCard() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>("makan");
  const [digits, setDigits] = useState("");
  const createdAt = useMemo(() => new Date(), []);

  const displayAmount = digits ? formatNumber(Number(digits)) : "";

  const handleAmountChange = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 12);
    setDigits(next);
  };

  return (
    <section className="min-w-0 rounded-3xl bg-[#c7ff3d] p-5 text-black sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-lg font-bold tracking-tight sm:text-xl">Catat Cepat</h2>

        <button
          type="button"
          aria-label="Ubah tanggal dan jam"
          className="flex shrink-0 items-center gap-1.5 rounded-full px-1 py-0.5 text-xs font-medium text-black/65 transition-transform duration-100 ease-out active:scale-105 sm:text-sm"
        >
          <span>{formatTimestamp(createdAt)}</span>
          <Pencil size={13} strokeWidth={2.4} />
        </button>
      </div>

      <div className="mt-4 flex items-baseline gap-2">
        <span className="text-3xl font-bold tracking-tight sm:text-4xl">Rp</span>
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          aria-label="Nominal transaksi"
          placeholder="0"
          value={displayAmount}
          onChange={handleAmountChange}
          className="w-full min-w-0 bg-transparent text-4xl font-bold leading-none tracking-tight text-black outline-none placeholder:text-black/35 sm:text-5xl"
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
          className="flex items-center justify-center gap-2 rounded-full bg-[#ff4f5e] px-4 py-3.5 text-sm font-semibold text-white transition-transform duration-100 ease-out active:scale-105 sm:text-base"
        >
          <Minus size={18} strokeWidth={2.5} />
          <span>Pengeluaran</span>
        </button>
        <button
          type="button"
          className="flex items-center justify-center gap-2 rounded-full bg-[#11120f] px-4 py-3.5 text-sm font-semibold text-white transition-transform duration-100 ease-out active:scale-105 sm:text-base"
        >
          <Plus size={18} strokeWidth={2.5} />
          <span>Pemasukan</span>
        </button>
      </div>
    </section>
  );
}
