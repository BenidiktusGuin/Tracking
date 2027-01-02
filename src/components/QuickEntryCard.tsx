import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { Minus, Pencil, Plus } from "lucide-react";
import DateTimePicker from "./DateTimePicker";
import type { Account, CategoryId, Currency, TransactionInput } from "../types/finance";
import { CATEGORY_LIST, getCategoryIcon, getCategoryMeta } from "../utils/categories";
import {
  allowsDecimal,
  amountInputToNumber,
  formatAmountInput,
  formatTimestamp,
  getCurrencySymbol,
  parseAmountInput,
} from "../utils/format";
import { playExpenseSfx, playIncomeSfx } from "../utils/sfx";

const amountTextClass =
  "font-sans! text-2xl! font-bold! leading-none! tracking-tight! text-black! md:text-5xl!";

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
  const selectedMeta = getCategoryMeta(selectedCategory);

  const handleAmountChange = (event: ChangeEvent<HTMLInputElement>) => {
    setAmountInput(parseAmountInput(event.target.value, currency));
  };

  const handleSave = (type: "expense" | "income") => {
    const amount = amountInputToNumber(amountInput);
    if (amount <= 0) return;
    const category = getCategoryMeta(selectedCategory);
    const fallbackTitle = category.label;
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
    <section className="min-w-0 rounded-3xl bg-[#c7ff3d] p-3.5 text-black md:p-6">
      <div className="flex items-center justify-between gap-2 md:gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="shrink-0 text-[15px] font-bold leading-5 tracking-tight md:text-xl">Quick Entry</h2>
          <span
            aria-live="polite"
            className="truncate rounded-full bg-black/[0.08] px-2 py-0.5 text-[10px] font-semibold text-black/60 md:text-xs"
          >
            {selectedMeta.label}
          </span>
        </div>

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

      <div className="mt-2 flex items-baseline gap-1.5 md:mt-4 md:gap-2">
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

      <div className="mt-2 grid grid-cols-4 gap-1.5 md:mt-5 md:gap-3">
        {CATEGORY_LIST.map((category) => {
          const Icon = getCategoryIcon(category.id);
          const selected = category.id === selectedCategory;
          return (
            <button
              key={category.id}
              type="button"
              aria-label={category.label}
              title={category.label}
              aria-pressed={selected}
              onClick={() => {
                setSelectedCategory(category.id);
                if (category.id !== "lainnya") setCustomTitle("");
              }}
              className={`grid h-9 place-items-center rounded-xl border transition-all duration-150 ease-out active:scale-95 md:h-14 md:rounded-2xl ${
                selected
                  ? "border-[#11120f] bg-[#11120f] shadow-sm"
                  : "border-black/10 bg-black/[0.045] text-black/65 hover:border-black/20 hover:bg-black/[0.08]"
              }`}
              style={selected ? { color: category.color } : undefined}
            >
              <Icon size={16} strokeWidth={2.1} className="h-4 w-4 md:h-[22px] md:w-[22px]" />
            </button>
          );
        })}
      </div>

      {selectedCategory === "lainnya" && (
        <input
          type="text"
          autoComplete="off"
          aria-label="Other transaction name"
          placeholder="Transaction name"
          value={customTitle}
          onChange={(event) => setCustomTitle(event.target.value)}
          className="mt-1.5 w-full rounded-lg border border-black/15 bg-black/[0.04] px-2.5 py-1.5 text-xs! font-medium text-black outline-none transition-colors placeholder:text-black/40 focus:border-black/35 md:mt-3 md:rounded-xl md:px-3.5 md:py-2.5 md:text-base!"
        />
      )}

      <div className="mt-2 grid grid-cols-2 gap-2 md:mt-5 md:gap-3">
        <button
          type="button"
          onClick={() => handleSave("expense")}
          className="flex items-center justify-center gap-1.5 rounded-full bg-[#ff4f5e] px-3 py-2.5 text-sm! font-semibold text-white transition-transform duration-100 ease-out active:scale-105 md:gap-2 md:px-4 md:py-3.5 md:text-base!"
        >
          <Minus size={16} strokeWidth={2.5} className="h-4 w-4 md:h-[18px] md:w-[18px]" />
          <span>Expense</span>
        </button>
        <button
          type="button"
          onClick={() => handleSave("income")}
          className="flex items-center justify-center gap-1.5 rounded-full bg-[#11120f] px-3 py-2.5 text-sm! font-semibold text-[#c7ff3d] transition-transform duration-100 ease-out active:scale-105 md:gap-2 md:px-4 md:py-3.5 md:text-base!"
        >
          <Plus size={16} strokeWidth={2.5} className="h-4 w-4 md:h-[18px] md:w-[18px]" />
          <span>Income</span>
        </button>
      </div>
    </section>
  );
}
