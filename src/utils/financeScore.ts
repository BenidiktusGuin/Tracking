import type { Transaction } from "../types/finance";
import { isNonEssentialSpend } from "./categories";

export type FinanceScoreTierId = "poor" | "fair" | "average" | "good" | "great";

export interface FinanceScoreTier {
  id: FinanceScoreTierId;
  label: string;
  color: string;
}

export interface FinanceScoreBreakdown {
  savingsRate: {
    points: number;
    maxPoints: number;
    ratio: number;
  };
  nonEssentialControl: {
    points: number;
    maxPoints: number;
    ratio: number;
  };
  trackingConsistency: {
    points: number;
    maxPoints: number;
    days: number;
  };
}

export interface FinanceScoreResult {
  score: number | null;
  tier: FinanceScoreTier | null;
  breakdown: FinanceScoreBreakdown | null;
  windowDays: number;
  loggedDays: number;
  minimumDays: number;
  hasIncome: boolean;
}

const WINDOW_DAYS = 30;
const MINIMUM_LOGGED_DAYS = 5;
const TRACKING_GOAL_DAYS = 22;
const SAVINGS_MAX_POINTS = 45;
const NON_ESSENTIAL_MAX_POINTS = 30;
const TRACKING_MAX_POINTS = 25;
const NON_ESSENTIAL_FULL_RATIO = 0.15;
const NON_ESSENTIAL_ZERO_RATIO = 0.45;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function getTier(score: number): FinanceScoreTier {
  if (score <= 34) return { id: "poor", label: "Poor", color: "#ff4f5e" };
  if (score <= 64) return { id: "fair", label: "Fair", color: "#ff8a65" };
  if (score <= 82) return { id: "average", label: "Average", color: "#f3f3f1" };
  if (score <= 93) return { id: "good", label: "Good", color: "#a3e635" };
  return { id: "great", label: "Great", color: "#c7ff3d" };
}

function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function emptyResult(loggedDays: number, hasIncome: boolean): FinanceScoreResult {
  return {
    score: null,
    tier: null,
    breakdown: null,
    windowDays: WINDOW_DAYS,
    loggedDays,
    minimumDays: MINIMUM_LOGGED_DAYS,
    hasIncome,
  };
}

export function calculateFinanceScore(
  transactions: Transaction[],
  now: Date = new Date(),
): FinanceScoreResult {
  const endTime = now.getTime();
  const windowStart = new Date(now);
  windowStart.setHours(0, 0, 0, 0);
  windowStart.setDate(windowStart.getDate() - (WINDOW_DAYS - 1));
  const startTime = windowStart.getTime();

  let income = 0;
  let expense = 0;
  let nonEssentialExpense = 0;
  const trackedDays = new Set<string>();

  transactions.forEach((transaction) => {
    if (transaction.type === "transfer") return;
    const date = new Date(transaction.createdAt);
    const time = date.getTime();
    if (Number.isNaN(time) || time < startTime || time > endTime) return;
    if (!Number.isFinite(transaction.amount)) return;

    trackedDays.add(localDateKey(date));
    if (transaction.type === "income") income += transaction.amount;
    if (transaction.type === "expense") {
      expense += transaction.amount;
      if (isNonEssentialSpend(transaction.category)) {
        nonEssentialExpense += transaction.amount;
      }
    }
  });

  if (trackedDays.size < MINIMUM_LOGGED_DAYS || income === 0) {
    return emptyResult(trackedDays.size, income > 0);
  }

  const savingsRatio = (income - expense) / income;
  const savingsPoints = SAVINGS_MAX_POINTS * clamp(savingsRatio / 0.5, 0, 1);

  const nonEssentialRatio = nonEssentialExpense / income;
  const nonEssentialPoints =
    NON_ESSENTIAL_MAX_POINTS *
    clamp(
      (NON_ESSENTIAL_ZERO_RATIO - nonEssentialRatio) /
        (NON_ESSENTIAL_ZERO_RATIO - NON_ESSENTIAL_FULL_RATIO),
      0,
      1,
    );

  const trackingPoints = TRACKING_MAX_POINTS * clamp(trackedDays.size / TRACKING_GOAL_DAYS, 0, 1);

  const score = Math.round(clamp(savingsPoints + nonEssentialPoints + trackingPoints, 0, 100));
  const tier = getTier(score);

  return {
    score,
    tier,
    breakdown: {
      savingsRate: {
        points: savingsPoints,
        maxPoints: SAVINGS_MAX_POINTS,
        ratio: savingsRatio,
      },
      nonEssentialControl: {
        points: nonEssentialPoints,
        maxPoints: NON_ESSENTIAL_MAX_POINTS,
        ratio: nonEssentialRatio,
      },
      trackingConsistency: {
        points: trackingPoints,
        maxPoints: TRACKING_MAX_POINTS,
        days: trackedDays.size,
      },
    },
    windowDays: WINDOW_DAYS,
    loggedDays: trackedDays.size,
    minimumDays: MINIMUM_LOGGED_DAYS,
    hasIncome: true,
  };
}
