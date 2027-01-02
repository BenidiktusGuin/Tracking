import {
  Car,
  Circle,
  Gamepad2,
  GraduationCap,
  HeartPulse,
  MoreHorizontal,
  ReceiptText,
  ShoppingBag,
  UtensilsCrossed,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { BudgetCategory, CategoryId } from "../types/finance";

const FALLBACK_CATEGORY_ICON: LucideIcon = Circle;

const CATEGORY_ICONS: Partial<Record<CategoryId, LucideIcon>> = {
  makan: UtensilsCrossed,
  transport: Car,
  bills: ReceiptText,
  health: HeartPulse,
  belanja: ShoppingBag,
  entertainment: Gamepad2,
  education: GraduationCap,
  lainnya: MoreHorizontal,
};

export function getCategoryIcon(category: CategoryId | null | undefined): LucideIcon {
  if (!category) return FALLBACK_CATEGORY_ICON;
  return CATEGORY_ICONS[category] ?? FALLBACK_CATEGORY_ICON;
}

export type CategoryGroup = "essential" | "nonEssential";

export interface CategoryMeta {
  id: CategoryId;
  budgetCategory: BudgetCategory;
  label: string;
  group: CategoryGroup;
  color: string;
  icon: LucideIcon;
}

export const CATEGORY_LIST: CategoryMeta[] = [
  {
    id: "makan",
    budgetCategory: "food",
    label: "Food",
    group: "essential",
    color: "#c7ff3d",
    icon: getCategoryIcon("makan"),
  },
  {
    id: "transport",
    budgetCategory: "transport",
    label: "Transport",
    group: "essential",
    color: "#2dd4bf",
    icon: getCategoryIcon("transport"),
  },
  {
    id: "bills",
    budgetCategory: "bills",
    label: "Bills",
    group: "essential",
    color: "#fbbf24",
    icon: getCategoryIcon("bills"),
  },
  {
    id: "health",
    budgetCategory: "health",
    label: "Health",
    group: "essential",
    color: "#f472b6",
    icon: getCategoryIcon("health"),
  },
  {
    id: "belanja",
    budgetCategory: "shopping",
    label: "Shopping",
    group: "nonEssential",
    color: "#ff4f5e",
    icon: getCategoryIcon("belanja"),
  },
  {
    id: "entertainment",
    budgetCategory: "entertainment",
    label: "Entertainment",
    group: "nonEssential",
    color: "#a78bfa",
    icon: getCategoryIcon("entertainment"),
  },
  {
    id: "education",
    budgetCategory: "education",
    label: "Education",
    group: "nonEssential",
    color: "#60a5fa",
    icon: getCategoryIcon("education"),
  },
  {
    id: "lainnya",
    budgetCategory: "other",
    label: "Other",
    group: "nonEssential",
    color: "#f3f3f1",
    icon: getCategoryIcon("lainnya"),
  },
];

export const CATEGORY_META = CATEGORY_LIST.reduce(
  (map, meta) => {
    map[meta.id] = meta;
    return map;
  },
  {} as Record<CategoryId, CategoryMeta>,
);

export const CATEGORY_GROUP_LABELS: Record<CategoryGroup, string> = {
  essential: "Essential",
  nonEssential: "Non-essential",
};

export function getCategoryMeta(category: CategoryId | null | undefined): CategoryMeta {
  if (category && CATEGORY_META[category]) return CATEGORY_META[category];
  return CATEGORY_META.lainnya;
}

export function isNonEssentialSpend(category: CategoryId | null | undefined): boolean {
  return category === "belanja" || category === "entertainment" || category === "lainnya";
}
