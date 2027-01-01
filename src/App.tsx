import CashflowChart from "./components/CashflowChart";
import HeaderSaldo from "./components/HeaderSaldo";
import HistoryList from "./components/HistoryList";
import QuickEntryCard from "./components/QuickEntryCard";
import { useFinanceStore } from "./hooks/useFinanceStore";

export default function App() {
  const {
    accounts,
    transactions,
    totalBalance,
    activeAccountId,
    setActiveAccountId,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    transferBalance,
  } = useFinanceStore();

  const activeAccount = accounts.find((account) => account.id === activeAccountId) ?? accounts[0];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0b0c0a] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[620px] bg-[radial-gradient(ellipse_65%_55%_at_50%_-5%,rgba(199,206,61,0.22),rgba(120,112,42,0.1)_38%,transparent_72%)]"
      />

      <main className="relative mx-auto w-full max-w-7xl px-4 pb-8 pt-4 sm:px-6 md:pb-12 md:pt-10 lg:px-8">
        <HeaderSaldo
          totalBalance={totalBalance}
          accounts={accounts}
          activeAccountId={activeAccountId}
          onSelectAccount={setActiveAccountId}
          onTransfer={transferBalance}
        />

        <div className="mt-4 grid grid-cols-1 gap-4 md:mt-7 md:gap-5 lg:grid-cols-2 lg:items-start lg:gap-6">
          <CashflowChart transactions={transactions} />

          <div className="flex min-w-0 flex-col gap-4 md:gap-5 lg:gap-6">
            <QuickEntryCard activeAccount={activeAccount} onAddTransaction={addTransaction} />
            <HistoryList
              transactions={transactions}
              accounts={accounts}
              onUpdateTransaction={updateTransaction}
              onDeleteTransaction={deleteTransaction}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
