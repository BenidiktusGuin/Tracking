import { ArrowRightLeft, Car, MoreHorizontal, ShoppingBag, UtensilsCrossed } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { accounts, transactions } from "../data/seed";
import type { AccountId, CategoryId, Transaction, TransactionType } from "../types/finance";
import { formatRupiah } from "../utils/format";

const accountNames = accounts.reduce<Record<AccountId, string>>(
  (names, account) => ({ ...names, [account.id]: account.name }),
  { cash: "", bank: "", ewallet: "" },
);

const categoryIcons: Record<CategoryId, LucideIcon> = {
  makan: UtensilsCrossed,
  transport: Car,
  belanja: ShoppingBag,
  lainnya: MoreHorizontal,
};

function getIcon(transaction: Transaction): LucideIcon {
  if (transaction.type === "transfer") return ArrowRightLeft;
  return categoryIcons[transaction.category ?? "lainnya"];
}

function getSubtitle(transaction: Transaction): string {
  if (transaction.type === "transfer" && transaction.toAccountId) {
    return `${transaction.time} • ${accountNames[transaction.accountId]} → ${accountNames[transaction.toAccountId]}`;
  }
  return `${transaction.time} • ${accountNames[transaction.accountId]}`;
}

function getAmountClass(type: TransactionType): string {
  if (type === "expense") return "text-[#ff4f5e]";
  if (type === "income") return "text-[#c7ff3d]";
  return "text-white/85";
}

function getAmountText(transaction: Transaction): string {
  if (transaction.type === "expense") return `-${formatRupiah(transaction.amount)}`;
  if (transaction.type === "income") return `+${formatRupiah(transaction.amount)}`;
  return formatRupiah(transaction.amount);
}

export default function HistoryList() {
  return (
    <section className="min-w-0 rounded-3xl border border-white/[0.06] bg-[#141512] p-5 sm:p-6">
      <h2 className="text-lg font-semibold tracking-tight text-white sm:text-xl">Riwayat</h2>

      <ul className="mt-4 divide-y divide-white/[0.05]">
        {transactions.map((transaction) => {
          const Icon = getIcon(transaction);
          return (
            <li key={transaction.id} className="flex items-center gap-3.5 py-3.5 first:pt-1 last:pb-0 sm:gap-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/[0.06] bg-white/[0.05] text-white/75">
                <Icon size={18} strokeWidth={1.9} />
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-white sm:text-[15px]">{transaction.title}</p>
                <p className="mt-0.5 truncate text-xs text-white/45">{getSubtitle(transaction)}</p>
              </div>

              <p
                className={`shrink-0 text-sm font-semibold tabular-nums sm:text-[15px] ${getAmountClass(transaction.type)}`}
              >
                {getAmountText(transaction)}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
