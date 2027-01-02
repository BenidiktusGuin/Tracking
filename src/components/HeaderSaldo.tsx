import { useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRightLeft, ArrowUpRight, Landmark, Menu, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import TransferModal from "./TransferModal";
import type { Account, AccountId, Currency, TransferInput } from "../types/finance";
import { formatCompact, formatCurrency } from "../utils/format";

const accountIcons: Record<AccountId, LucideIcon> = {
  cash: ArrowUpRight,
  bank: Landmark,
  ewallet: Wallet,
};

interface HeaderSaldoProps {
  totalBalance: number;
  accounts: Account[];
  currency: Currency;
  activeAccountId: AccountId;
  onOpenSidebar: () => void;
  onSelectAccount: (accountId: AccountId) => void;
  onTransfer: (input: TransferInput) => boolean;
}

export default function HeaderSaldo({
  totalBalance,
  accounts,
  currency,
  activeAccountId,
  onOpenSidebar,
  onSelectAccount,
  onTransfer,
}: HeaderSaldoProps) {
  const [isTransferOpen, setIsTransferOpen] = useState(false);

  return (
    <>
      <header className="flex flex-col gap-4 pb-2 pt-6 md:gap-5 md:pb-0 md:pt-0 xl:flex-row xl:items-end xl:justify-between">
        <div className="min-w-0 shrink-0">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              aria-label="Open sidebar"
              onClick={onOpenSidebar}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-white/70 transition-transform duration-100 ease-out hover:bg-white/[0.06] hover:text-white active:scale-105 md:h-9 md:w-9"
            >
              <Menu size={20} strokeWidth={2.2} className="md:h-[18px] md:w-[18px]" />
            </button>
            <p className="shrink-0 text-sm font-medium text-white/50 md:text-base">Total Balance</p>
          </div>
          <h1 className="mt-2 whitespace-nowrap text-[2.1rem] font-bold leading-[1.08] tracking-tight text-white sm:text-[2.25rem] md:mt-2 md:text-5xl md:leading-none lg:text-6xl">
            {formatCurrency(totalBalance, currency)}
          </h1>
        </div>

        <div className="no-scrollbar -mx-4 flex min-w-0 flex-nowrap items-center gap-2 overflow-x-auto whitespace-nowrap px-4 py-1 sm:-mx-6 sm:px-6 md:mx-0 md:gap-3 md:px-0">
          {accounts.map((account) => {
            const Icon = accountIcons[account.id];
            const active = account.id === activeAccountId;
            return (
              <button
                key={account.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectAccount(account.id)}
                className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-xs! font-semibold transition-transform duration-100 ease-out active:scale-105 md:gap-2 md:px-4 md:py-2.5 md:text-base! ${
                  active
                    ? "bg-[#f4f6ee] text-[#0b0c0a]"
                    : "border border-white/10 bg-[#141512] text-white/85"
                }`}
              >
                <Icon size={16} strokeWidth={2.2} className="h-3.5 w-3.5 shrink-0 md:h-4 md:w-4" />
                <span>{account.name}</span>
                <span className={active ? "text-[#0b0c0a]/40" : "text-white/30"}>•</span>
                <span>{formatCompact(account.balance, currency)}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setIsTransferOpen(true)}
            className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/70 px-3 py-2 text-xs! font-semibold text-white transition-transform duration-100 ease-out active:scale-105 md:gap-2 md:px-5 md:py-2.5 md:text-base!"
          >
            <ArrowRightLeft size={16} strokeWidth={2.2} className="h-3.5 w-3.5 shrink-0 md:h-4 md:w-4" />
            <span>Transfer</span>
          </button>
        </div>
      </header>

      {isTransferOpen &&
        createPortal(
          <TransferModal
            accounts={accounts}
            currency={currency}
            initialFromAccountId={activeAccountId}
            onClose={() => setIsTransferOpen(false)}
            onTransfer={onTransfer}
          />,
          document.body,
        )}
    </>
  );
}
