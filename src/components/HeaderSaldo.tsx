import { useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRightLeft, ArrowUpRight, Landmark, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import TransferModal from "./TransferModal";
import type { Account, AccountId, TransferInput } from "../types/finance";
import { formatCompact, formatRupiah } from "../utils/format";

const accountIcons: Record<AccountId, LucideIcon> = {
  cash: ArrowUpRight,
  bank: Landmark,
  ewallet: Wallet,
};

interface HeaderSaldoProps {
  totalBalance: number;
  accounts: Account[];
  activeAccountId: AccountId;
  onSelectAccount: (accountId: AccountId) => void;
  onTransfer: (input: TransferInput) => boolean;
}

export default function HeaderSaldo({
  totalBalance,
  accounts,
  activeAccountId,
  onSelectAccount,
  onTransfer,
}: HeaderSaldoProps) {
  const [isTransferOpen, setIsTransferOpen] = useState(false);

  return (
    <>
      <header className="flex flex-col gap-3 md:gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div className="shrink-0">
          <p className="text-xs font-medium text-white/50 md:text-base">Total Saldo</p>
          <h1 className="mt-1 whitespace-nowrap text-[2rem] font-bold leading-none tracking-tight text-white sm:text-[2.25rem] md:mt-1.5 md:text-5xl lg:text-6xl">
            {formatRupiah(totalBalance)}
          </h1>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="no-scrollbar flex min-w-0 flex-1 flex-nowrap items-center gap-2 overflow-x-auto whitespace-nowrap sm:gap-3">
            {accounts.map((account) => {
              const Icon = accountIcons[account.id];
              const active = account.id === activeAccountId;
              return (
                <button
                  key={account.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectAccount(account.id)}
                  className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs! font-semibold transition-transform duration-100 ease-out active:scale-105 md:gap-2 md:px-4 md:py-2.5 md:text-base! ${
                    active
                      ? "bg-[#f4f6ee] text-[#0b0c0a]"
                      : "border border-white/10 bg-[#141512] text-white/85"
                  }`}
                >
                  <Icon size={16} strokeWidth={2.2} className="h-3.5 w-3.5 shrink-0 md:h-4 md:w-4" />
                  <span>{account.name}</span>
                  <span className={active ? "text-[#0b0c0a]/40" : "text-white/30"}>•</span>
                  <span>{formatCompact(account.balance)}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setIsTransferOpen(true)}
            className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/70 px-3 py-1.5 text-xs! font-semibold text-white transition-transform duration-100 ease-out active:scale-105 md:gap-2 md:px-5 md:py-2.5 md:text-base!"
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
            initialFromAccountId={activeAccountId}
            onClose={() => setIsTransferOpen(false)}
            onTransfer={onTransfer}
          />,
          document.body,
        )}
    </>
  );
}
