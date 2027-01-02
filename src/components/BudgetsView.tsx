import { useEffect, useMemo, useRef, useState } from "react";
import { Menu, PiggyBank } from "lucide-react";
import type { BudgetCategory, Budgets, Currency, Transaction } from "../types/finance";
import { BUDGET_CATEGORIES, getBudgetOverview, getBudgetSummaries } from "../utils/budget";
import type { BudgetStatus } from "../utils/budget";
import { CATEGORY_GROUP_LABELS } from "../utils/categories";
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

const STATUS_STYLES: Record<BudgetStatus, { label: string; text: string; bar: string }> = {
  unset: { label: "", text: "text-white/35", bar: "bg-white/15" },
  safe: { label: "On track", text: "text-white/40", bar: "bg-[#c7ff3d]" },
  near: { label: "Near limit", text: "text-[#ffb020]", bar: "bg-[#ffb020]" },
  over: { label: "Over budget", text: "text-[#ff4f5e]", bar: "bg-[#ff4f5e]" },
};

function clampPercent(value: number | null): number {
  if (value === null || !Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

export default function BudgetsView({
  transactions,
  budgets,
  currency,
  walletName,
  onSetCategoryBudget,
  onOpenSidebar,
}: BudgetsViewProps) {
  const [editingCategory, setEditingCategory] = useState<BudgetCategory | null>(null);
  const [limitDraft, setLimitDraft] = useState("");
  const skipCommitRef = useRef(false);
  const summaries = useMemo(() => getBudgetSummaries(transactions, budgets), [transactions, budgets]);
  const overview = useMemo(() => getBudgetOverview(summaries), [summaries]);
  const overviewStyle = STATUS_STYLES[overview.status];

  useEffect(() => {
    skipCommitRef.current = false;
    setEditingCategory(null);
    setLimitDraft("");
  }, [budgets, currency]);

  const startEditing = (category: BudgetCategory, limit: number | null) => {
    skipCommitRef.current = false;
    setEditingCategory(category);
    setLimitDraft(limit !== null ? parseAmountInput(String(limit), currency) : "");
  };

  const commitEditing = () => {
    if (skipCommitRef.current) {
      skipCommitRef.current = false;
      return;
    }
    if (!editingCategory) return;
    const amount = amountInputToNumber(limitDraft);
    onSetCategoryBudget(editingCategory, amount);
    setEditingCategory(null);
    setLimitDraft("");
  };

  const cancelEditing = () => {
    skipCommitRef.current = true;
    setEditingCategory(null);
    setLimitDraft("");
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

      <div className="mt-5 rounded-2xl bg-[#141512] p-4 md:mt-7 md:p-5">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35">
              Total spent this month
            </p>
            <p className="mt-1 break-words text-2xl font-bold leading-tight tracking-tight text-white tabular-nums">
              {formatCurrency(overview.totalSpent, currency)}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35">
              Combined limits
            </p>
            <p className="mt-1 text-sm font-semibold text-white/75 tabular-nums">
              {overview.totalLimit !== null
                ? formatCurrency(overview.totalLimit, currency)
                : "No limits set"}
            </p>
          </div>
          {overview.status !== "unset" && (
            <p className={`text-[11px] font-semibold tabular-nums ${overviewStyle.text}`}>
              {Math.floor(overview.percent ?? 0)}%
            </p>
          )}
        </div>

        {overview.totalLimit !== null ? (
          <>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[0.07]">
              <div
                className={`h-full rounded-full transition-all duration-300 ease-out ${overviewStyle.bar}`}
                style={{ width: `${clampPercent(overview.percent)}%` }}
              />
            </div>
            <p
              className={`mt-2 text-[11px] font-medium ${
                overview.status === "over"
                  ? "text-[#ff4f5e]"
                  : overview.status === "near"
                    ? "text-[#ffb020]"
                    : "text-white/45"
              }`}
            >
              {overview.status === "over"
                ? overview.overBy > 0
                  ? `Over combined limits by ${formatCurrency(overview.overBy, currency)}`
                  : "Combined limits reached"
                : `${formatCurrency(overview.remaining, currency)} left across all limits`}
            </p>
          </>
        ) : (
          <p className="mt-2 text-[11px] font-medium text-white/40">
            Set at least one category limit to track overall progress.
          </p>
        )}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 md:mt-5 md:grid-cols-2">
        {summaries.map((summary) => {
          const category = BUDGET_CATEGORIES.find((item) => item.id === summary.id);
          if (!category) return null;
          const Icon = category.icon;
          const style = STATUS_STYLES[summary.status];
          const percent = summary.percent ?? 0;
          const width = clampPercent(percent);
          const editing = editingCategory === summary.id;
          const inputId = `budget-${summary.id}`;

          return (
            <article key={summary.id} className="rounded-3xl bg-[#141512] p-4 md:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-xl"
                    style={{ backgroundColor: `${category.color}1f`, color: category.color }}
                  >
                    <Icon size={17} strokeWidth={2} />
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-semibold text-white">{summary.label}</h2>
                    <p className="mt-0.5 truncate text-[11px] text-white/40">
                      {CATEGORY_GROUP_LABELS[category.group]} · This month
                    </p>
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

              <div className="mt-4 flex items-end justify-between gap-3">
                <div className={editing ? "min-w-0 flex-1" : "min-w-0"}>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35">
                    Monthly Limit
                  </p>
                  {editing ? (
                    <div className="mt-1.5 flex items-center gap-2 rounded-xl bg-[#0b0c0a] px-3 py-2.5 transition-colors focus-within:bg-black">
                      <span className="text-xs font-semibold text-white/35">
                        {getCurrencySymbol(currency)}
                      </span>
                      <input
                        id={inputId}
                        type="text"
                        inputMode={allowsDecimal(currency) ? "decimal" : "numeric"}
                        autoComplete="off"
                        autoFocus
                        aria-label={`${summary.label} monthly limit`}
                        placeholder="0"
                        value={formatAmountInput(limitDraft, currency)}
                        onChange={(event) => setLimitDraft(parseAmountInput(event.target.value, currency))}
                        onBlur={commitEditing}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            event.preventDefault();
                            event.currentTarget.blur();
                            return;
                          }
                          if (event.key === "Escape") {
                            event.preventDefault();
                            cancelEditing();
                          }
                        }}
                        className="w-full min-w-0 bg-transparent text-sm font-semibold text-white tabular-nums outline-none placeholder:text-white/25"
                      />
                    </div>
                  ) : (
                    <p className="mt-1 text-sm font-semibold text-white/85 tabular-nums">
                      {summary.limit !== null ? (
                        formatCurrency(summary.limit, currency)
                      ) : (
                        <span className="font-medium text-white/35">Not set</span>
                      )}
                    </p>
                  )}
                </div>
                {!editing && (
                  <div className="flex shrink-0 items-center gap-2">
                    {summary.limit !== null && (
                      <button
                        type="button"
                        aria-label={`Clear ${summary.label} limit`}
                        onClick={() => onSetCategoryBudget(summary.id, 0)}
                        className="text-[11px] font-medium text-white/35 transition-colors hover:text-white"
                      >
                        Clear
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={`${summary.limit !== null ? "Edit" : "Set"} ${summary.label} limit`}
                      onClick={() => startEditing(summary.id, summary.limit)}
                      className="rounded-lg bg-white/[0.06] px-2.5 py-1.5 text-[11px] font-semibold text-white/75 transition-colors hover:bg-white/[0.1] hover:text-white active:scale-95"
                    >
                      {summary.limit !== null ? "Edit" : "Set limit"}
                    </button>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
