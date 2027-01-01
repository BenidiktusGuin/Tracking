import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { cashflowByPeriod } from "../data/seed";
import type { CashflowPeriod } from "../types/finance";
import { formatCompact, formatRupiah } from "../utils/format";

const periodLabels: Record<CashflowPeriod, string> = {
  thisWeek: "Minggu Ini",
  lastWeek: "Minggu Lalu",
};

interface ChartTooltipProps {
  active?: boolean;
  label?: string | number;
  payload?: Array<{ dataKey?: string | number; value?: number | string }>;
}

function ChartTooltip({ active, label, payload }: ChartTooltipProps) {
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
            Pemasukan
          </span>
          <span className="font-semibold text-white">{formatRupiah(Number(income?.value ?? 0))}</span>
        </div>
        <div className="flex items-center justify-between gap-6">
          <span className="flex items-center gap-2 text-white/60">
            <span className="h-2 w-2 rounded-full bg-[#ff4f5e]" />
            Pengeluaran
          </span>
          <span className="font-semibold text-white">{formatRupiah(Number(expense?.value ?? 0))}</span>
        </div>
      </div>
    </div>
  );
}

export default function CashflowChart() {
  const [period, setPeriod] = useState<CashflowPeriod>("thisWeek");
  const data = cashflowByPeriod[period];
  const totals = useMemo(() => data[data.length - 1], [data]);

  return (
    <section className="min-w-0 rounded-3xl border border-white/[0.06] bg-[#141512] p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight text-white sm:text-xl">Arus Kas</h2>

        <div className="relative">
          <select
            aria-label="Filter periode arus kas"
            value={period}
            onChange={(event) => setPeriod(event.target.value as CashflowPeriod)}
            className="cursor-pointer appearance-none rounded-xl border border-white/10 bg-[#1a1b17] py-2 pl-3.5 pr-9 text-xs font-medium text-white/80 outline-none transition-transform duration-100 ease-out focus:border-white/25 active:scale-105 sm:text-sm"
          >
            {(Object.keys(periodLabels) as CashflowPeriod[]).map((key) => (
              <option key={key} value={key} className="bg-[#1a1b17] text-white">
                {periodLabels[key]}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-white/50"
            size={15}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#c7ff3d]" />
          <span className="text-white/50">Pemasukan:</span>
          <span className="font-semibold text-white">{formatRupiah(totals.income)}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff4f5e]" />
          <span className="text-white/50">Pengeluaran:</span>
          <span className="font-semibold text-white">{formatRupiah(totals.expense)}</span>
        </div>
      </div>

      <div className="mt-5 h-[260px] w-full sm:h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 6, left: 0, bottom: 0 }}>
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
              tickFormatter={(value: number) => formatCompact(value)}
              domain={[0, 5_500_000]}
              ticks={[0, 2_500_000, 5_000_000]}
            />
            <Tooltip
              content={<ChartTooltip />}
              cursor={{ stroke: "rgba(255,255,255,0.25)", strokeDasharray: "4 4" }}
            />
            <Area
              type="monotone"
              dataKey="income"
              name="Pemasukan"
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
              name="Pengeluaran"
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
