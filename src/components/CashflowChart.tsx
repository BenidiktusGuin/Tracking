import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { CashflowPeriod, CashflowPoint, Currency, Transaction } from "../types/finance";
import { formatCompact, formatCurrency } from "../utils/format";

const periodLabels: Record<CashflowPeriod, string> = {
  thisWeek: "This Week",
  thisMonth: "This Month",
  thisYear: "This Year",
};

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function getWeekStart(date: Date): Date {
  const start = new Date(date);
  const dayIndex = (start.getDay() + 6) % 7;
  start.setDate(start.getDate() - dayIndex);
  start.setHours(0, 0, 0, 0);
  return start;
}

function getNiceStep(value: number): number {
  if (value <= 0) return 1;
  const exponent = Math.floor(Math.log10(value));
  const fraction = value / 10 ** exponent;
  const niceFraction = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
  return niceFraction * 10 ** exponent;
}

function emptyPoints(labels: string[]): CashflowPoint[] {
  return labels.map((day) => ({ day, income: 0, expense: 0 }));
}

interface ChartTooltipProps {
  active?: boolean;
  label?: string | number;
  payload?: Array<{ dataKey?: string | number; value?: number | string }>;
  currency: Currency;
}

function ChartTooltip({ active, label, payload, currency }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  const income = payload.find((item) => item.dataKey === "income");
  const expense = payload.find((item) => item.dataKey === "expense");

  return (
    <div className="rounded-xl border border-white/10 bg-[#191a16] px-3.5 py-3 shadow-xl">
      <p className="mb-2 text-xs font-medium text-white/50">{label}</p>
      <div className="space-y-1.5 text-xs">
        <div className="flex items-center justify-between gap-6">
          <span className="flex items-center gap-2 text-white/60">
            <span className="h-2 w-2 rounded-full bg-[#c7ff3d]" />
            Income
          </span>
          <span className="font-semibold text-white">{formatCurrency(Number(income?.value ?? 0), currency)}</span>
        </div>
        <div className="flex items-center justify-between gap-6">
          <span className="flex items-center gap-2 text-white/60">
            <span className="h-2 w-2 rounded-full bg-[#ff4f5e]" />
            Expense
          </span>
          <span className="font-semibold text-white">{formatCurrency(Number(expense?.value ?? 0), currency)}</span>
        </div>
      </div>
    </div>
  );
}

interface CashflowChartProps {
  transactions: Transaction[];
  currency: Currency;
}

export default function CashflowChart({ transactions, currency }: CashflowChartProps) {
  const [period, setPeriod] = useState<CashflowPeriod>("thisWeek");

  const chart = useMemo(() => {
    const now = new Date();
    let data: CashflowPoint[];
    let startTime: number;
    let endTime: number;
    let getBucket: (date: Date) => number;

    if (period === "thisWeek") {
      const weekStart = getWeekStart(now);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);
      data = emptyPoints(DAY_LABELS);
      startTime = weekStart.getTime();
      endTime = weekEnd.getTime();
      getBucket = (date) => (date.getDay() + 6) % 7;
    } else if (period === "thisMonth") {
      const year = now.getFullYear();
      const month = now.getMonth();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const labels: string[] = [];
      for (let start = 1; start <= daysInMonth; start += 7) {
        const end = Math.min(start + 6, daysInMonth);
        labels.push(start === end ? `${start}` : `${start}–${end}`);
      }
      data = emptyPoints(labels);
      startTime = new Date(year, month, 1).getTime();
      endTime = new Date(year, month + 1, 1).getTime();
      getBucket = (date) => Math.floor((date.getDate() - 1) / 7);
    } else {
      const year = now.getFullYear();
      data = emptyPoints(MONTH_LABELS);
      startTime = new Date(year, 0, 1).getTime();
      endTime = new Date(year + 1, 0, 1).getTime();
      getBucket = (date) => date.getMonth();
    }

    let income = 0;
    let expense = 0;

    transactions.forEach((transaction) => {
      if (transaction.type === "transfer") return;
      const date = new Date(transaction.createdAt);
      const time = date.getTime();
      if (Number.isNaN(time) || time < startTime || time >= endTime) return;
      const index = getBucket(date);
      if (index < 0 || index >= data.length) return;
      if (transaction.type === "income") {
        data[index].income += transaction.amount;
        income += transaction.amount;
      } else {
        data[index].expense += transaction.amount;
        expense += transaction.amount;
      }
    });

    const maxValue = data.reduce((max, point) => Math.max(max, point.income, point.expense), 0);
    const step = getNiceStep(maxValue > 0 ? (maxValue * 1.15) / 3 : currency === "IDR" ? 50_000 : 50);
    const yMax = step * 3;

    return {
      data,
      totals: { income, expense },
      yMax,
      yTicks: [0, step, step * 2, yMax],
    };
  }, [transactions, period, currency]);

  return (
    <section className="min-w-0 rounded-3xl border border-white/[0.06] bg-[#141512] p-3.5 md:p-6">
      <div className="flex items-center justify-between gap-2 md:gap-3">
        <h2 className="text-base font-semibold tracking-tight text-white md:text-xl">Cashflow</h2>

        <div className="relative">
          <select
            aria-label="Cashflow period filter"
            value={period}
            onChange={(event) => setPeriod(event.target.value as CashflowPeriod)}
            className="cursor-pointer appearance-none rounded-xl border border-white/10 bg-[#1a1b17] py-1.5 pl-3 pr-8 text-xs! font-medium text-white/80 outline-none transition-transform duration-100 ease-out focus:border-white/25 active:scale-105 md:py-2 md:pl-3.5 md:pr-9 md:text-base!"
          >
            {(Object.keys(periodLabels) as CashflowPeriod[]).map((key) => (
              <option key={key} value={key} className="bg-[#1a1b17] text-white">
                {periodLabels[key]}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/50 md:right-3 md:h-[15px] md:w-[15px]"
            size={15}
          />
        </div>
      </div>

      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] md:mt-4 md:gap-x-6 md:gap-y-2 md:text-sm">
        <div className="flex items-center gap-1.5 md:gap-2">
          <span className="h-2 w-2 rounded-full bg-[#c7ff3d] md:h-2.5 md:w-2.5" />
          <span className="text-white/50">Income:</span>
          <span className="font-semibold text-white">{formatCurrency(chart.totals.income, currency)}</span>
        </div>
        <div className="flex items-center gap-1.5 md:gap-2">
          <span className="h-2 w-2 rounded-full bg-[#ff4f5e] md:h-2.5 md:w-2.5" />
          <span className="text-white/50">Expense:</span>
          <span className="font-semibold text-white">{formatCurrency(chart.totals.expense, currency)}</span>
        </div>
      </div>

      <div className="mt-2 h-24 w-full sm:h-36 md:mt-5 md:h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chart.data} margin={{ top: 10, right: 6, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#c7ff3d" stopOpacity={0.32} />
                <stop offset="100%" stopColor="#c7ff3d" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ff4f5e" stopOpacity={0.26} />
                <stop offset="100%" stopColor="#ff4f5e" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.08)" strokeDasharray="4 6" />
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "rgba(255,255,255,0.45)", fontSize: 12 }}
              dy={10}
            />
            <YAxis
              width={42}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "rgba(255,255,255,0.45)", fontSize: 12 }}
              tickFormatter={(value: number) => formatCompact(value, currency)}
              domain={[0, chart.yMax]}
              ticks={chart.yTicks}
            />
            <Tooltip
              content={<ChartTooltip currency={currency} />}
              cursor={{ stroke: "rgba(255,255,255,0.25)", strokeDasharray: "4 4" }}
            />
            <Area
              type="monotone"
              dataKey="income"
              name="Income"
              stroke="#c7ff3d"
              strokeWidth={2.5}
              fill="url(#incomeFill)"
              isAnimationActive={false}
              dot={false}
              activeDot={{ r: 5, fill: "#c7ff3d", stroke: "#141512", strokeWidth: 3 }}
            />
            <Area
              type="monotone"
              dataKey="expense"
              name="Expense"
              stroke="#ff4f5e"
              strokeWidth={2.5}
              fill="url(#expenseFill)"
              isAnimationActive={false}
              dot={false}
              activeDot={{ r: 5, fill: "#ff4f5e", stroke: "#141512", strokeWidth: 3 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
