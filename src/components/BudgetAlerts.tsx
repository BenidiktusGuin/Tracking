import { useMemo } from "react";
import { AlertTriangle, ChevronRight } from "lucide-react";
import type { Budgets, Currency, Transaction } from "../types/finance";
import { getBudgetSummaries } from "../utils/budget";
import { formatCurrency } from "../utils/format";

interface BudgetAlertsProps {
  transactions: Transaction[];
  budgets: Budgets | undefined;
  currency: Currency;
  onOpenBudgets: () => void;
}

export default function BudgetAlerts({
  transactions,
  budgets,
  currency,
  onOpenBudgets,
}: BudgetAlertsProps) {
  const alerts = useMemo(
    () =>
      getBudgetSummaries(transactions, budgets).filter(
        (summary) =>
          summary.status === "near" || summary.status === "reached" || summary.status === "over",
      ),
    [transactions, budgets],
  );

  if (alerts.length === 0) return null;

  return (
    <section aria-label="Budget alerts" className="mt-4 md:mt-5">
      <div className="overflow-hidden rounded-2xl bg-[#141512]">
        <div className="divide-y divide-white/[0.05]">
          {alerts.map((summary) => {
            const over = summary.status === "over" || summary.status === "reached";
            const text =
              summary.status === "over"
                ? `${summary.label} • Over budget by ${formatCurrency(summary.overBy, currency)}`
                : summary.status === "reached"
                  ? `${summary.label} • Limit reached`
                  : `${summary.label} • ${Math.floor(summary.percent ?? 0)}% used`;
            return (
              <button
                key={summary.id}
                type="button"
                onClick={onOpenBudgets}
                className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors duration-150 hover:bg-white/[0.04] active:bg-white/[0.07]"
              >
                <span
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${
                    over ? "bg-[#ff4f5e]/10 text-[#ff4f5e]" : "bg-[#ffb020]/10 text-[#ffb020]"
                  }`}
                >
                  <AlertTriangle size={14} strokeWidth={2.2} />
                </span>
                <span
                  className={`min-w-0 flex-1 text-xs font-semibold ${
                    over ? "text-[#ff4f5e]" : "text-[#ffb020]"
                  }`}
                >
                  {text}
                </span>
                <ChevronRight size={14} strokeWidth={2.2} className="shrink-0 text-white/30" />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
