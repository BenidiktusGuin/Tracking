import { useState } from "react";
import AnalyticsView from "./components/AnalyticsView";
import BudgetAlerts from "./components/BudgetAlerts";
import BudgetsView from "./components/BudgetsView";
import CashflowChart from "./components/CashflowChart";
import HeaderSaldo from "./components/HeaderSaldo";
import HistoryList from "./components/HistoryList";
import QuickEntryCard from "./components/QuickEntryCard";
import Sidebar from "./components/Sidebar";
import type { SidebarView } from "./components/Sidebar";
import { useFinanceStore } from "./hooks/useFinanceStore";

export default function App() {
  const {
    wallets,
    activeWalletId,
    accounts,
    transactions,
    totalBalance,
    currency,
    activeAccountId,
    setActiveAccountId,
    selectWallet,
    createWallet,
    renameWallet,
    deleteWallet,
    setCategoryBudget,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    transferBalance,
    createBackup,
    importBackup,
  } = useFinanceStore();
  const [view, setView] = useState<SidebarView>("home");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeWallet = wallets.find((wallet) => wallet.id === activeWalletId) ?? wallets[0];
  const activeAccount = accounts.find((account) => account.id === activeAccountId) ?? accounts[0];

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0b0c0a] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[620px] bg-[radial-gradient(ellipse_65%_55%_at_50%_-5%,rgba(199,206,61,0.22),rgba(120,112,42,0.1)_38%,transparent_72%)]"
      />

      <Sidebar
        open={sidebarOpen}
        view={view}
        wallets={wallets}
        activeWalletId={activeWalletId}
        onClose={() => setSidebarOpen(false)}
        onSelectView={setView}
        onSelectWallet={selectWallet}
        onCreateWallet={createWallet}
        onRenameWallet={renameWallet}
        onDeleteWallet={deleteWallet}
        onExportBackup={createBackup}
        onImportBackup={importBackup}
      />

      <div className="relative min-h-screen">
        <main className="relative mx-auto w-full max-w-7xl px-4 pb-8 pt-4 sm:px-6 md:pb-12 md:pt-10 lg:px-8">
          {view === "home" ? (
            <>
              <HeaderSaldo
                totalBalance={totalBalance}
                accounts={accounts}
                currency={currency}
                activeAccountId={activeAccountId}
                onOpenSidebar={() => setSidebarOpen(true)}
                onSelectAccount={setActiveAccountId}
                onTransfer={transferBalance}
              />

              <BudgetAlerts
                key={`budget-alerts-${activeWalletId}`}
                transactions={transactions}
                budgets={activeWallet.budgets}
                currency={currency}
                onOpenBudgets={() => {
                  setView("budgets");
                  setSidebarOpen(false);
                }}
              />

              <div className="mt-4 grid grid-cols-1 gap-4 md:mt-7 md:gap-5 lg:grid-cols-2 lg:items-start lg:gap-6">
                <CashflowChart transactions={transactions} currency={currency} />

                <div className="flex min-w-0 flex-col gap-4 md:gap-5 lg:gap-6">
                  <QuickEntryCard
                    key={`quick-${activeWalletId}`}
                    activeAccount={activeAccount}
                    currency={currency}
                    onAddTransaction={addTransaction}
                  />
                  <HistoryList
                    key={`history-${activeWalletId}`}
                    transactions={transactions}
                    accounts={accounts}
                    currency={currency}
                    onUpdateTransaction={updateTransaction}
                    onDeleteTransaction={deleteTransaction}
                  />
                </div>
              </div>
            </>
          ) : view === "analytics" ? (
            <AnalyticsView
              key={`analytics-${activeWalletId}`}
              transactions={transactions}
              currency={currency}
              walletName={activeWallet.name}
              onOpenSidebar={() => setSidebarOpen(true)}
            />
          ) : view === "budgets" ? (
            <BudgetsView
              key={`budgets-${activeWalletId}`}
              transactions={transactions}
              budgets={activeWallet.budgets}
              currency={currency}
              walletName={activeWallet.name}
              onSetCategoryBudget={setCategoryBudget}
              onOpenSidebar={() => setSidebarOpen(true)}
            />
          ) : null}
        </main>
      </div>
    </div>
  );
}
