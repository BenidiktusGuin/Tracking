import { useEffect, useMemo, useState } from "react";
import {
  Car,
  Menu,
  MoreHorizontal,
  PiggyBank,
  ShoppingBag,
  UtensilsCrossed,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { BudgetCategory, Budgets, Currency, Transaction } from "../types/finance";
import {
  BUDGET_CATEGORIES,
  getBudgetSummaries,
} from "../utils/budget";
import type { BudgetStatus } from "../utils/budget";
import {
  allowsDecimal,
  amountInputToNumber,
  formatAmountInput,
  formatCurrency,
  getCurrencySymbol,
  parseAmountInput,
} from "../utils/format";

interface BudgetsViewProps {
  transactions: Transaction[];
  budgets: Budgets | undefined;
  currency: Currency;
  walletName: string;
  onSetCategoryBudget: (category: BudgetCategory, amount: number) => void;
  onOpenSidebar: () => void;
}

const categoryIcons: Record<BudgetCategory, LucideIcon> = {
  food: UtensilsCrossed,
  transport: Car,
  shopping: ShoppingBag,
  other: MoreHorizontal,
};

const STATUS_STYLES: Record<BudgetStatus, { label: string; text: string; bar: string }> = {
  unset: { label: "", text: "text-white/35", bar: "bg-white/15" },
  safe: { label: "On track", text: "text-white/40", bar: "bg-[#c7ff3d]" },
  near: { label: "Near limit", text: "text-[#ffb020]", bar: "bg-[#ffb020]" },
  over: { label: "Over budget", text: "text-[#ff4f5e]", bar: "bg-[#ff4f5e]" },
};

function buildDrafts(budgets: Budgets | undefined, currency: Currency): Record<BudgetCategory, string> {
  const drafts: Record<BudgetCategory, string> = {
    food: "",
    transport: "",
    shopping: "",
    other: "",
  };
  BUDGET_CATEGORIES.forEach((category) => {
    const value = budgets?.[category.id];
    if (typeof value === "number" && Number.isFinite(value) && value > 0) {
      drafts[category.id] = parseAmountInput(String(value), currency);
    }
  });
  return drafts;
}

export default function BudgetsView({
  transactions,
  budgets,
  currency,
  walletName,
  onSetCategoryBudget,
  onOpenSidebar,
}: BudgetsViewProps) {
  const [drafts, setDrafts] = useState<Record<BudgetCategory, string>>(() =>
    buildDrafts(budgets, currency),
  );
  const summaries = useMemo(() => getBudgetSummaries(transactions, budgets), [transactions, budgets]);

  useEffect(() => {
    setDrafts(buildDrafts(budgets, currency));
  }, [budgets, currency]);

  const commitBudget = (category: BudgetCategory) => {
    const amount = amountInputToNumber(drafts[category]);
    onSetCategoryBudget(category, amount);
  };

  const clearBudget = (category: BudgetCategory) => {
    setDrafts((current) => ({ ...current, [category]: "" }));
    onSetCategoryBudget(category, 0);
  };

  return (
    <section className="min-h-[70vh]">
      <div className="flex items-center">
        <button
          type="button"
          aria-label="Open sidebar"
          onClick={onOpenSidebar}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white/70 transition-transform duration-100 ease-out hover:bg-white/[0.06] hover:text-white active:scale-105"
        >
          <Menu size={18} strokeWidth={2.2} />
        </button>
      </div>

      <div className="mt-5 md:mt-7">
        <div className="flex items-center gap-2 text-[#c7ff3d]">
          <PiggyBank size={16} strokeWidth={2.2} />
          <p className="text-[11px] font-bold uppercase tracking-[0.18em]">Budgeting</p>
        </div>
        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-3xl md:text-4xl">
          Budgets
        </h1>
        <p className="mt-2 max-w-xl text-sm text-white/50">
          Monthly category limits for {walletName} in {currency}.
        </p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 md:mt-7 md:grid-cols-2">
        {summaries.map((summary) => {
          const category = BUDGET_CATEGORIES.find((item) => item.id === summary.id);
          if (!category) return null;
          const Icon = categoryIcons[summary.id];
          const style = STATUS_STYLES[summary.status];
          const percent = summary.percent ?? 0;
          const width = Math.min(100, Math.max(0, percent));
          const inputId = `budget-${summary.id}`;

          return (
            <article key={summary.id} className="rounded-3xl bg-[#141512] p-4 md:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/[0.05] text-white/70">
                    <Icon size={17} strokeWidth={2} />
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-semibold text-white">{summary.label}</h2>
                    <p className="mt-0.5 text-[11px] text-white/40">This month</p>
                  </div>
                </div>
                {style.label && (
                  <span className={`shrink-0 text-[11px] font-semibold ${style.text}`}>
                    {style.label}
                  </span>
                )}
              </div>

              <div className="mt-4 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <p className="break-words text-2xl font-bold leading-tight tracking-tight text-white tabular-nums">
                    {formatCurrency(summary.spent, currency)}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-white/40">
                    {summary.limit !== null
                      ? `of ${formatCurrency(summary.limit, currency)}`
                      : "No limit set"}
                  </p>
                </div>
                {summary.limit !== null && (
                  <p className={`shrink-0 text-[11px] font-semibold tabular-nums ${style.text}`}>
                    {Math.floor(percent)}%
                  </p>
                )}
              </div>

              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                <div
                  className={`h-full rounded-full transition-all duration-300 ease-out ${style.bar}`}
                  style={{ width: `${width}%` }}
                />
              </div>

              <p className="mt-2 min-h-4 text-[11px] font-medium text-white/45">
                {summary.status === "over"
                  ? summary.overBy > 0
                    ? `Over budget by ${formatCurrency(summary.overBy, currency)}`
                    : "No remaining budget"
                  : summary.limit !== null
                    ? `${formatCurrency(summary.remaining, currency)} remaining`
                    : "Set a limit to track this category."}
              </p>

              <div className="mt-4">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={inputId}
                    className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35"
                  >
                    Monthly Limit
                  </label>
                  {summary.limit !== null && (
                    <button
                      type="button"
                      onClick={() => clearBudget(summary.id)}
                      className="text-[11px] font-medium text-white/35 transition-colors hover:text-white"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div className="mt-1.5 flex items-center gap-2 rounded-xl bg-[#0b0c0a] px-3 py-2.5 transition-colors focus-within:bg-black">
                  <span className="text-xs font-semibold text-white/35">
                    {getCurrencySymbol(currency)}
                  </span>
                  <input
                    id={inputId}
                    type="text"
                    inputMode={allowsDecimal(currency) ? "decimal" : "numeric"}
                    autoComplete="off"
                    placeholder="0"
                    value={formatAmountInput(drafts[summary.id], currency)}
                    onChange={(event) => {
                      setDrafts((current) => ({
                        ...current,
                        [summary.id]: parseAmountInput(event.target.value, currency),
                      }));
                    }}
                    onBlur={() => commitBudget(summary.id)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        event.currentTarget.blur();
                      }
                    }}
                    className="w-full min-w-0 bg-transparent text-sm font-semibold text-white tabular-nums outline-none placeholder:text-white/25"
                  />
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
