import { useMemo, useState } from "react";
import { ArrowUpRight, BarChart3, Menu } from "lucide-react";
import FinanceScoreCard from "./FinanceScoreCard";
import MonthDetailModal from "./MonthDetailModal";
import type { Currency, Transaction } from "../types/finance";
import { calculateFinanceScore } from "../utils/financeScore";
import { formatCompact, formatCurrency } from "../utils/format";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

interface MonthRecap {
  key: string;
  month: number;
  year: number;
  monthName: string;
  income: number;
  expense: number;
  net: number;
  transactions: Transaction[];
}

const CARD_THEMES = [
  {
    bg: "bg-[#c7ff3d]",
    text: "text-[#0b0c0a]",
    muted: "text-[#0b0c0a]/65",
    chip: "bg-[#0b0c0a]/10",
    border: "border-[#0b0c0a]/15",
  },
  {
    bg: "bg-[#6e6f6b]",
    text: "text-white",
    muted: "text-white/75",
    chip: "bg-white/10",
    border: "border-white/15",
  },
  {
    bg: "bg-[#f3f3f1]",
    text: "text-[#0b0c0a]",
    muted: "text-[#0b0c0a]/65",
    chip: "bg-[#0b0c0a]/10",
    border: "border-[#0b0c0a]/15",
  },
  {
    bg: "bg-[#ff4f5e]",
    text: "text-[#0b0c0a]",
    muted: "text-[#0b0c0a]/65",
    chip: "bg-[#0b0c0a]/10",
    border: "border-[#0b0c0a]/15",
  },
];

interface AnalyticsViewProps {
  transactions: Transaction[];
  currency: Currency;
  walletName: string;
  onOpenSidebar: () => void;
}

function buildMonthlyRecaps(transactions: Transaction[]): MonthRecap[] {
  const groups = new Map<string, MonthRecap>();

  transactions.forEach((transaction) => {
    if (transaction.type === "transfer") return;
    const date = new Date(transaction.createdAt);
    if (Number.isNaN(date.getTime())) return;
    const year = date.getFullYear();
    const month = date.getMonth();
    const key = `${year}-${String(month + 1).padStart(2, "0")}`;
    const existing = groups.get(key);

    if (existing) {
      existing.transactions.push(transaction);
      if (transaction.type === "income") existing.income += transaction.amount;
      if (transaction.type === "expense") existing.expense += transaction.amount;
      return;
    }

    groups.set(key, {
      key,
      month,
      year,
      monthName: MONTH_NAMES[month],
      income: transaction.type === "income" ? transaction.amount : 0,
      expense: transaction.type === "expense" ? transaction.amount : 0,
      net: 0,
      transactions: [transaction],
    });
  });

  return Array.from(groups.values())
    .map((item) => ({ ...item, net: item.income - item.expense }))
    .sort((a, b) => b.year - a.year || b.month - a.month);
}

export default function AnalyticsView({
  transactions,
  currency,
  walletName,
  onOpenSidebar,
}: AnalyticsViewProps) {
  const [selectedMonthKey, setSelectedMonthKey] = useState<string | null>(null);
  const months = useMemo(() => buildMonthlyRecaps(transactions), [transactions]);
  const financeScore = useMemo(() => calculateFinanceScore(transactions), [transactions]);
  const selectedMonth = selectedMonthKey
    ? months.find((month) => month.key === selectedMonthKey) ?? null
    : null;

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
          <BarChart3 size={16} strokeWidth={2.2} />
          <p className="text-[11px] font-bold uppercase tracking-[0.18em]">Analytics</p>
        </div>
        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-3xl md:text-4xl">
          Monthly Recap
        </h1>
        <p className="mt-2 max-w-xl text-sm text-white/50">
          Income, expenses, and net balance for {walletName}, grouped by month.
        </p>
      </div>

      <div className="mt-5 md:mt-7">
        <FinanceScoreCard result={financeScore} />
      </div>

      {months.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-white/[0.06] bg-[#141512] px-5 py-12 text-center md:mt-8 md:py-16">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-white/[0.05] text-white/45">
            <BarChart3 size={24} strokeWidth={2.1} />
          </span>
          <h2 className="mt-4 text-lg font-semibold tracking-tight text-white">No monthly recap yet</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-white/45">
            Add an income or expense transaction in {walletName} to see its monthly recap here.
          </p>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 md:mt-7 md:grid-cols-2 md:gap-4 lg:grid-cols-3">
          {months.map((month, index) => {
            const theme = CARD_THEMES[index % CARD_THEMES.length];
            return (
              <button
                key={month.key}
                type="button"
                aria-label={`Open ${month.monthName} ${month.year} recap`}
                onClick={() => setSelectedMonthKey(month.key)}
                style={{ zIndex: index + 1 }}
                className={`group relative -mt-6 block w-full overflow-hidden rounded-[2rem] px-4 pb-8 pt-4 text-left shadow-xl shadow-black/20 ring-1 ring-black/10 transition-transform duration-150 ease-out first:mt-0 last:pb-4 active:scale-[1.02] hover:-translate-y-1 md:mt-0 md:rounded-3xl md:p-5 md:last:pb-5 ${theme.bg} ${theme.text}`}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="min-w-0">
                    <p className={`text-[9px] font-bold uppercase tracking-[0.16em] ${theme.muted}`}>
                      {month.year}
                    </p>
                    <h2 className="mt-0 truncate text-xl font-extrabold tracking-tight md:text-2xl">
                      {month.monthName}
                    </h2>
                  </div>
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border ${theme.border} ${theme.muted}`}
                  >
                    <ArrowUpRight size={14} strokeWidth={2.4} />
                  </span>
                </div>

                <div className="mt-2.5">
                  <p className={`text-[9px] font-bold uppercase tracking-[0.16em] ${theme.muted}`}>
                    Net Total
                  </p>
                  <p className="mt-0.5 break-words text-2xl font-bold leading-tight tracking-tight md:text-[1.65rem]">
                    {formatCurrency(month.net, currency)}
                  </p>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[10px] font-semibold md:text-[11px]">
                  <span className={`rounded-full px-2 py-0.5 ${theme.chip}`}>
                    Income {formatCompact(month.income, currency)}
                  </span>
                  <span className={`rounded-full px-2 py-0.5 ${theme.chip}`}>
                    Expense {formatCompact(month.expense, currency)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {selectedMonth && (
        <MonthDetailModal
          monthName={selectedMonth.monthName}
          year={selectedMonth.year}
          transactions={selectedMonth.transactions}
          currency={currency}
          onClose={() => setSelectedMonthKey(null)}
        />
      )}
    </section>
  );
}
