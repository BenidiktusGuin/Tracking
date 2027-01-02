import { useId, useState } from "react";
import { Activity, AlertTriangle, ChevronDown, TrendingDown, TrendingUp, Trophy } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { FinanceScoreResult, FinanceScoreTierId } from "../utils/financeScore";

interface FinanceScoreCardProps {
  result: FinanceScoreResult;
}

interface TierVisual {
  icon: LucideIcon;
  text: string;
  badge: string;
  bar: string;
  iconWrap: string;
  iconMotion: string;
}

const TIER_VISUALS: Record<FinanceScoreTierId, TierVisual> = {
  poor: {
    icon: AlertTriangle,
    text: "text-[#ff4f5e]",
    badge: "border-[#ff4f5e]/25 bg-[#ff4f5e]/10 text-[#ff4f5e]",
    bar: "bg-[#ff4f5e]",
    iconWrap: "border-[#ff4f5e]/20 bg-[#ff4f5e]/10 text-[#ff4f5e]",
    iconMotion: "motion-safe:animate-pulse",
  },
  fair: {
    icon: TrendingDown,
    text: "text-[#ff8a65]",
    badge: "border-[#ff8a65]/25 bg-[#ff8a65]/10 text-[#ff8a65]",
    bar: "bg-[#ff8a65]",
    iconWrap: "border-[#ff8a65]/20 bg-[#ff8a65]/10 text-[#ff8a65]",
    iconMotion: "",
  },
  average: {
    icon: Activity,
    text: "text-[#f3f3f1]",
    badge: "border-[#f3f3f1]/20 bg-[#f3f3f1]/10 text-[#f3f3f1]",
    bar: "bg-[#f3f3f1]",
    iconWrap: "border-[#f3f3f1]/15 bg-[#f3f3f1]/10 text-[#f3f3f1]",
    iconMotion: "",
  },
  good: {
    icon: TrendingUp,
    text: "text-[#a3e635]",
    badge: "border-[#a3e635]/25 bg-[#a3e635]/10 text-[#a3e635]",
    bar: "bg-[#a3e635]",
    iconWrap: "border-[#a3e635]/20 bg-[#a3e635]/10 text-[#a3e635]",
    iconMotion: "",
  },
  great: {
    icon: Trophy,
    text: "text-[#c7ff3d]",
    badge: "border-[#c7ff3d]/25 bg-[#c7ff3d]/10 text-[#c7ff3d]",
    bar: "bg-[#c7ff3d]",
    iconWrap: "border-[#c7ff3d]/25 bg-[#c7ff3d]/10 text-[#c7ff3d] shadow-[0_0_22px_rgba(199,255,61,0.14)]",
    iconMotion: "drop-shadow-[0_0_10px_rgba(199,255,61,0.45)] group-hover:drop-shadow-[0_0_18px_rgba(199,255,61,0.7)]",
  },
};

const NO_DATA_VISUAL: TierVisual = {
  icon: Activity,
  text: "text-white/30",
  badge: "border-white/10 bg-white/[0.04] text-white/45",
  bar: "bg-white/20",
  iconWrap: "border-white/10 bg-white/[0.04] text-white/35",
  iconMotion: "",
};

export default function FinanceScoreCard({ result }: FinanceScoreCardProps) {
  const [expanded, setExpanded] = useState(false);
  const panelId = useId();
  const hasScore = result.score !== null && result.tier !== null && result.breakdown !== null;
  const needsMoreDays = !hasScore && result.hasIncome && result.loggedDays < result.minimumDays;
  const visual = result.tier ? TIER_VISUALS[result.tier.id] : NO_DATA_VISUAL;
  const Icon = visual.icon;
  const breakdown = result.breakdown;

  const toggle = () => {
    if (!hasScore) return;
    setExpanded((current) => !current);
  };

  const rows =
    breakdown === null
      ? []
      : [
          {
            label: "Savings Rate",
            hint: `${Math.round(breakdown.savingsRate.ratio * 100)}% saved`,
            points: breakdown.savingsRate.points,
            maxPoints: breakdown.savingsRate.maxPoints,
          },
          {
            label: "Non-Essential Control",
            hint: `${Math.round(breakdown.nonEssentialControl.ratio * 100)}% non-essential`,
            points: breakdown.nonEssentialControl.points,
            maxPoints: breakdown.nonEssentialControl.maxPoints,
          },
          {
            label: "Tracking Consistency",
            hint: `${breakdown.trackingConsistency.days}/${result.windowDays} days`,
            points: breakdown.trackingConsistency.points,
            maxPoints: breakdown.trackingConsistency.maxPoints,
          },
        ];

  return (
    <div
      role={hasScore ? "button" : undefined}
      tabIndex={hasScore ? 0 : undefined}
      aria-expanded={hasScore ? expanded : undefined}
      aria-controls={hasScore ? panelId : undefined}
      onClick={toggle}
      onKeyDown={(event) => {
        if (!hasScore) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          toggle();
        }
      }}
      className={`group rounded-3xl border border-white/[0.06] bg-[#141512] p-4 transition-transform duration-150 ease-out md:p-5 ${
        hasScore ? "cursor-pointer select-none hover:-translate-y-0.5 active:scale-[0.995]" : ""
      }`}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/40">Finance Score</p>
            <span
              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] ${visual.badge}`}
            >
              {result.tier?.label ?? "No Data"}
            </span>
          </div>

          <div className="mt-2 flex items-end gap-1.5">
            <p
              className={`text-4xl font-bold leading-none tracking-tight tabular-nums md:text-5xl ${
                hasScore ? visual.text : "text-white/30"
              }`}
            >
              {hasScore ? result.score : "—"}
            </p>
            {hasScore && <span className="pb-0.5 text-xs font-medium text-white/35">/100</span>}
          </div>

          {hasScore ? (
            <p className="mt-1.5 text-xs leading-relaxed text-white/45">
              Last {result.windowDays} days · Tap to {expanded ? "hide" : "view"} breakdown
            </p>
          ) : needsMoreDays ? (
            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-white/45">
              Log at least {result.minimumDays} days to unlock ({result.loggedDays}/{result.minimumDays} days).
            </p>
          ) : (
            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-white/45">
              Not enough data yet. Log income and expenses in the last {result.windowDays} days to calculate
              your score.
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-col items-center gap-2">
          <div
            className={`grid h-14 w-14 place-items-center rounded-2xl border md:h-16 md:w-16 ${visual.iconWrap}`}
          >
            <Icon
              size={34}
              strokeWidth={2.1}
              className={`h-8 w-8 transition-transform duration-150 ease-out md:h-9 md:w-9 ${visual.iconMotion} ${
                hasScore ? "group-hover:-rotate-6 group-hover:scale-110 group-active:rotate-3 group-active:scale-95" : ""
              }`}
            />
          </div>
          {hasScore && (
            <ChevronDown
              size={16}
              className={`text-white/35 transition-transform duration-150 ease-out ${expanded ? "rotate-180" : ""}`}
            />
          )}
        </div>
      </div>

      {hasScore && expanded && (
        <div id={panelId} className="mt-4 border-t border-white/[0.06] pt-4">
          <div className="space-y-3">
            {rows.map((row) => {
              const width = Math.min(100, Math.max(0, (row.points / row.maxPoints) * 100));
              return (
                <div key={row.label}>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] font-semibold text-white/75 md:text-xs">{row.label}</p>
                    <p className="shrink-0 text-[10px] font-medium text-white/40 md:text-[11px]">{row.hint}</p>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2.5">
                    <div className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
                      <div
                        className={`h-full rounded-full ${visual.bar}`}
                        style={{ width: `${width}%` }}
                      />
                    </div>
                    <span className="w-11 shrink-0 text-right text-[10px] font-semibold tabular-nums text-white/50">
                      {Math.round(row.points)}/{row.maxPoints}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
