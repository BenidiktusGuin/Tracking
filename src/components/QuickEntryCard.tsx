import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { Car, Minus, MoreHorizontal, Pencil, Plus, ShoppingBag, UtensilsCrossed } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import DateTimePicker from "./DateTimePicker";
import { categories } from "../data/seed";
import type { Account, CategoryId, Currency, TransactionInput } from "../types/finance";
import {
  allowsDecimal,
  amountInputToNumber,
  formatAmountInput,
  formatTimestamp,
  getCurrencySymbol,
  parseAmountInput,
} from "../utils/format";
import { playExpenseSfx, playIncomeSfx } from "../utils/sfx";

const categoryIcons: Record<CategoryId, LucideIcon> = {
  makan: UtensilsCrossed,
  transport: Car,
  belanja: ShoppingBag,
  lainnya: MoreHorizontal,
};

const amountTextClass =
  "font-sans! text-3xl! font-bold! leading-none! tracking-tight! text-black! md:text-5xl!";

interface QuickEntryCardProps {
  activeAccount: Account;
  currency: Currency;
  onAddTransaction: (input: TransactionInput) => boolean;
}

export default function QuickEntryCard({ activeAccount, currency, onAddTransaction }: QuickEntryCardProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>("makan");
  const [amountInput, setAmountInput] = useState("");
  const [createdAt, setCreatedAt] = useState(() => new Date().toISOString());
  const [isCustomDate, setIsCustomDate] = useState(false);
  const [now, setNow] = useState(() => new Date().toISOString());
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [customTitle, setCustomTitle] = useState("");
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isCustomDate) return;
    const updateNow = () => {
      const current = new Date().toISOString();
      setNow(current);
      setCreatedAt(current);
    };
    updateNow();
    const timer = window.setInterval(updateNow, 15_000);
    return () => window.clearInterval(timer);
  }, [isCustomDate]);

  useEffect(() => {
    setAmountInput((current) => {
      if (!allowsDecimal(currency)) return current.split(".")[0];
      return parseAmountInput(current, currency);
    });
  }, [currency]);

  useEffect(() => {
    if (!isPickerOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setIsPickerOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsPickerOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isPickerOpen]);

  const displayTimestamp = isCustomDate ? createdAt : now;
  const displayAmount = formatAmountInput(amountInput, currency);

  const handleAmountChange = (event: ChangeEvent<HTMLInputElement>) => {
    setAmountInput(parseAmountInput(event.target.value, currency));
  };

  const handleSave = (type: "expense" | "income") => {
    const amount = amountInputToNumber(amountInput);
    if (amount <= 0) return;
    const category = categories.find((option) => option.id === selectedCategory);
    const fallbackTitle = category?.label ?? "Other";
    const title = selectedCategory === "lainnya" ? customTitle.trim() || fallbackTitle : fallbackTitle;
    const savedAt = isCustomDate ? createdAt : new Date().toISOString();
    const saved = onAddTransaction({
      title,
      type,
      category: selectedCategory,
      amount,
      accountId: activeAccount.id,
      createdAt: savedAt,
    });
    if (!saved) return;
    const nextNow = new Date().toISOString();
    setAmountInput("");
    setCustomTitle("");
    setCreatedAt(nextNow);
    setNow(nextNow);
    setIsCustomDate(false);
    setIsPickerOpen(false);
    if (type === "income") {
      playIncomeSfx();
    } else {
      playExpenseSfx();
    }
  };

  return (
    <section className="min-w-0 rounded-3xl bg-[#c7ff3d] p-4 text-black md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2 md:gap-3">
        <h2 className="text-base font-bold tracking-tight md:text-xl">Quick Entry</h2>

        <div ref={pickerRef} className="relative shrink-0">
          <button
            type="button"
            aria-label="Change date and time"
            aria-expanded={isPickerOpen}
            onClick={() => setIsPickerOpen((open) => !open)}
            className="flex items-center gap-1.5 rounded-full px-1 py-0.5 text-xs! font-medium text-black/65 transition-transform duration-100 ease-out active:scale-105 md:text-base!"
          >
            <span>{formatTimestamp(new Date(displayTimestamp))}</span>
            <Pencil size={13} strokeWidth={2.4} />
          </button>

          {isPickerOpen && (
            <div className="absolute right-0 top-full z-30 mt-2 w-[340px] max-w-[calc(100vw-4rem)] rounded-2xl border border-white/10 bg-[#141512] p-1 shadow-2xl shadow-black/40">
              <DateTimePicker
                value={displayTimestamp}
                onChange={(next) => {
                  setCreatedAt(next);
                  setIsCustomDate(true);
                }}
              />
            </div>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-baseline gap-2 md:mt-4">
        <span className={amountTextClass}>{getCurrencySymbol(currency)}</span>
        <input
          type="text"
          inputMode={allowsDecimal(currency) ? "decimal" : "numeric"}
          autoComplete="off"
          aria-label="Transaction amount"
          placeholder="0"
          value={displayAmount}
          onChange={handleAmountChange}
          className={`${amountTextClass} w-full min-w-0 bg-transparent p-0 outline-none placeholder:text-black/35`}
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-2 md:mt-5 md:gap-2.5">
        {categories.map((category) => {
          const Icon = categoryIcons[category.id];
          const selected = category.id === selectedCategory;
          return (
            <button
              key={category.id}
              type="button"
              aria-pressed={selected}
              onClick={() => {
                setSelectedCategory(category.id);
                if (category.id !== "lainnya") setCustomTitle("");
              }}
              className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs! font-semibold transition-transform duration-100 ease-out active:scale-105 md:px-3 md:py-2 md:text-base! ${
                selected
                  ? "border-[#11120f] bg-[#11120f] text-[#c7ff3d]"
                  : "border-black/15 bg-black/[0.04] text-black/75 hover:bg-black/[0.08]"
              }`}
            >
              <Icon size={15} strokeWidth={2.2} className="h-3.5 w-3.5 md:h-[15px] md:w-[15px]" />
              <span>{category.label}</span>
            </button>
          );
        })}
      </div>

      {selectedCategory === "lainnya" && (
        <input
          type="text"
          autoComplete="off"
          aria-label="Other transaction name"
          placeholder="Transaction name (e.g. Online course)"
          value={customTitle}
          onChange={(event) => setCustomTitle(event.target.value)}
          className="mt-2.5 w-full rounded-xl border border-black/15 bg-black/[0.04] px-3 py-2 text-xs! font-medium text-black outline-none transition-colors placeholder:text-black/40 focus:border-black/35 md:mt-3 md:px-3.5 md:py-2.5 md:text-base!"
        />
      )}

      <div className="mt-4 grid grid-cols-2 gap-2.5 md:mt-5 md:gap-3">
        <button
          type="button"
          onClick={() => handleSave("expense")}
          className="flex items-center justify-center gap-1.5 rounded-full bg-[#ff4f5e] px-3 py-3 text-sm! font-semibold text-white transition-transform duration-100 ease-out active:scale-105 md:gap-2 md:px-4 md:py-3.5 md:text-base!"
        >
          <Minus size={18} strokeWidth={2.5} className="h-4 w-4 md:h-[18px] md:w-[18px]" />
          <span>Expense</span>
        </button>
        <button
          type="button"
          onClick={() => handleSave("income")}
          className="flex items-center justify-center gap-1.5 rounded-full bg-[#11120f] px-3 py-3 text-sm! font-semibold text-white transition-transform duration-100 ease-out active:scale-105 md:gap-2 md:px-4 md:py-3.5 md:text-base!"
        >
          <Plus size={18} strokeWidth={2.5} className="h-4 w-4 md:h-[18px] md:w-[18px]" />
          <span>Income</span>
        </button>
      </div>
    </section>
  );
}
