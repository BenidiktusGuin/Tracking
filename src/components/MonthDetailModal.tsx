import { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { BarChart3, X } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { Currency, Transaction } from "../types/finance";
import { formatCompact, formatCurrency } from "../utils/format";

const CATEGORY_LABELS: Record<string, string> = {
  makan: "Food",
  transport: "Transport",
  belanja: "Shopping",
  lainnya: "Other",
};

const INCOME_COLORS = ["#c7ff3d", "#f3f3f1", "#ff4f5e", "#6e6f6b"];
const EXPENSE_COLORS = ["#ff4f5e", "#f3f3f1", "#c7ff3d", "#6e6f6b"];

interface BreakdownItem {
  name: string;
  value: number;
  share: number;
}

interface ChartPanelProps {
  title: string;
  items: BreakdownItem[];
  total: number;
  currency: Currency;
  colors: string[];
}

interface MonthDetailModalProps {
  monthName: string;
  year: number;
  transactions: Transaction[];
  currency: Currency;
  onClose: () => void;
}

function getCategoryLabel(transaction: Transaction): string {
  if (!transaction.category || transaction.category === "lainnya") return "Other";
  return CATEGORY_LABELS[transaction.category] ?? "Other";
}

function buildBreakdown(transactions: Transaction[], type: "income" | "expense"): BreakdownItem[] {
  const totals = new Map<string, number>();
  let total = 0;

  transactions.forEach((transaction) => {
    if (transaction.type !== type) return;
    const label = getCategoryLabel(transaction);
    totals.set(label, (totals.get(label) ?? 0) + transaction.amount);
    total += transaction.amount;
  });

  return Array.from(totals.entries())
    .map(([name, value]) => ({ name, value, share: total > 0 ? (value / total) * 100 : 0 }))
    .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
}

function ChartPanel({ title, items, total, currency, colors }: ChartPanelProps) {
  const typeLabel = title.replace(" Breakdown", "").toLowerCase();

  return (
    <div className="rounded-2xl border border-white/[0.06] bg-[#0b0c0a] p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold tracking-tight text-white">{title}</h3>
        <span className="text-xs font-semibold text-white/45">{formatCompact(total, currency)}</span>
      </div>

      {items.length === 0 ? (
        <div className="mt-3 flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 px-4 text-center">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-white/[0.04] text-white/35">
            <BarChart3 size={18} strokeWidth={2.1} />
          </span>
          <p className="mt-3 text-xs font-medium text-white/45">
            No {typeLabel} entries for this month.
          </p>
        </div>
      ) : (
        <>
          <div className="relative mt-2 h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={items}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={76}
                  paddingAngle={2}
                  stroke="none"
                  isAnimationActive={false}
                >
                  {items.map((item, index) => (
                    <Cell key={item.name} fill={colors[index % colors.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [formatCurrency(Number(value), currency), String(name)]}
                  contentStyle={{
                    backgroundColor: "#141512",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                    fontSize: "12px",
                    color: "#fff",
                  }}
                  itemStyle={{ color: "#fff" }}
                  labelStyle={{ display: "none" }}
                  wrapperStyle={{ outline: "none" }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/35">Total</span>
              <span className="mt-0.5 max-w-[92px] truncate text-sm font-bold text-white">
                {formatCompact(total, currency)}
              </span>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            {items.map((item, index) => (
              <div key={item.name} className="flex items-center justify-between gap-2 text-xs">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: colors[index % colors.length] }}
                  />
                  <span className="truncate text-white/65">{item.name}</span>
                  <span className="shrink-0 text-white/35">{Math.round(item.share)}%</span>
                </div>
                <span className="shrink-0 font-semibold text-white">
                  {formatCurrency(item.value, currency)}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function MonthDetailModal({
  monthName,
  year,
  transactions,
  currency,
  onClose,
}: MonthDetailModalProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const details = useMemo(() => {
    const entries = transactions.filter((transaction) => transaction.type !== "transfer");
    const income = entries
      .filter((transaction) => transaction.type === "income")
      .reduce((sum, transaction) => sum + transaction.amount, 0);
    const expense = entries
      .filter((transaction) => transaction.type === "expense")
      .reduce((sum, transaction) => sum + transaction.amount, 0);
    return {
      income,
      expense,
      net: income - expense,
      incomeItems: buildBreakdown(entries, "income"),
      expenseItems: buildBreakdown(entries, "expense"),
    };
  }, [transactions]);

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="month-detail-title"
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#141512] shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/40">Monthly Recap</p>
            <h2
              id="month-detail-title"
              className="mt-1 truncate text-xl font-bold tracking-tight text-white sm:text-2xl"
            >
              {monthName} {year}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close month details"
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white/55 transition-transform duration-100 ease-out hover:bg-white/5 hover:text-white active:scale-105"
          >
            <X size={18} />
          </button>
        </div>

        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pb-5 sm:px-6 sm:pb-6">
          <div className="grid grid-cols-3 gap-2">
            <div className="min-w-0 rounded-2xl border border-white/[0.06] bg-[#0b0c0a] px-3 py-3">
              <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-white/40 sm:text-[10px]">
                Total Income
              </p>
              <p className="mt-1 break-words text-[11px] font-bold leading-tight text-[#c7ff3d] sm:text-base">
                {formatCurrency(details.income, currency)}
              </p>
            </div>
            <div className="min-w-0 rounded-2xl border border-white/[0.06] bg-[#0b0c0a] px-3 py-3">
              <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-white/40 sm:text-[10px]">
                Total Expense
              </p>
              <p className="mt-1 break-words text-[11px] font-bold leading-tight text-[#ff4f5e] sm:text-base">
                {formatCurrency(details.expense, currency)}
              </p>
            </div>
            <div className="min-w-0 rounded-2xl border border-white/[0.06] bg-[#0b0c0a] px-3 py-3">
              <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-white/40 sm:text-[10px]">
                Net Balance
              </p>
              <p className="mt-1 break-words text-[11px] font-bold leading-tight text-white sm:text-base">
                {formatCurrency(details.net, currency)}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <ChartPanel
              title="Income Breakdown"
              items={details.incomeItems}
              total={details.income}
              currency={currency}
              colors={INCOME_COLORS}
            />
            <ChartPanel
              title="Expense Breakdown"
              items={details.expenseItems}
              total={details.expense}
              currency={currency}
              colors={EXPENSE_COLORS}
            />
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
