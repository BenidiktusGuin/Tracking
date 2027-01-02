import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { createPortal } from "react-dom";
import { BarChart3, Check, Download, House, Pencil, PiggyBank, Trash2, Upload, Wallet as WalletIcon, X } from "lucide-react";
import NewWalletModal from "./NewWalletModal";
import type { BackupImportResult } from "../hooks/useFinanceStore";
import type { Currency, Wallet } from "../types/finance";

export type SidebarView = "home" | "analytics" | "budgets";

interface SidebarProps {
  open: boolean;
  view: SidebarView;
  wallets: Wallet[];
  activeWalletId: string;
  onClose: () => void;
  onSelectView: (view: SidebarView) => void;
  onSelectWallet: (id: string) => void;
  onCreateWallet: (name: string, currency: Currency) => boolean;
  onRenameWallet: (id: string, name: string) => boolean;
  onDeleteWallet: (id: string) => void;
  onExportBackup: () => string;
  onImportBackup: (raw: string) => BackupImportResult;
}

export default function Sidebar({
  open,
  view,
  wallets,
  activeWalletId,
  onClose,
  onSelectView,
  onSelectWallet,
  onCreateWallet,
  onRenameWallet,
  onDeleteWallet,
  onExportBackup,
  onImportBackup,
}: SidebarProps) {
  const [isNewWalletOpen, setIsNewWalletOpen] = useState(false);
  const [editingWalletId, setEditingWalletId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");
  const [backupMessage, setBackupMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) setBackupMessage(null);
  }, [open]);

  useEffect(() => {
    if (!open || isNewWalletOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, isNewWalletOpen, onClose]);

  const startRename = (wallet: Wallet) => {
    setEditingWalletId(wallet.id);
    setDraftName(wallet.name);
  };

  const cancelRename = () => {
    setEditingWalletId(null);
    setDraftName("");
  };

  const submitRename = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingWalletId) return;
    const trimmed = draftName.trim();
    if (!trimmed) return;
    onRenameWallet(editingWalletId, trimmed);
    cancelRename();
  };

  const handleSelectWallet = (id: string) => {
    onSelectWallet(id);
    cancelRename();
    onClose();
  };

  const handleSelectView = (next: SidebarView) => {
    onSelectView(next);
    onClose();
  };

  const handleDelete = (id: string) => {
    if (wallets.length <= 1) return;
    if (editingWalletId === id) cancelRename();
    onDeleteWallet(id);
  };

  const handleCreate = (name: string, currency: Currency) => {
    const created = onCreateWallet(name, currency);
    if (created) {
      setIsNewWalletOpen(false);
      onClose();
    }
    return created;
  };

  const handleExport = () => {
    const data = onExportBackup();
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `tracking-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setBackupMessage({ type: "success", text: "Backup exported." });
  };

  const handleImportClick = () => {
    if (!fileInputRef.current) return;
    fileInputRef.current.value = "";
    fileInputRef.current.click();
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const result = onImportBackup(text);
      if (!result.ok) {
        setBackupMessage({ type: "error", text: result.error ?? "Invalid backup file." });
        return;
      }
      cancelRename();
      setBackupMessage({ type: "success", text: "Backup restored." });
    } catch {
      setBackupMessage({ type: "error", text: "Could not read backup file." });
    }
  };

  return (
    <>
      <div
        aria-hidden={!open}
        className={`fixed inset-0 z-40 ${open ? "pointer-events-auto" : "pointer-events-none"}`}
      >
        <button
          type="button"
          aria-label="Close sidebar backdrop"
          tabIndex={open ? 0 : -1}
          onClick={onClose}
          className={`absolute inset-0 h-full w-full cursor-default bg-black/60 backdrop-blur-sm transition-opacity duration-150 ease-out ${
            open ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          aria-label="Wallet navigation"
          aria-hidden={!open}
          inert={!open}
          className={`relative flex h-full w-[280px] max-w-[85vw] flex-col border-r border-white/[0.06] bg-[#10110e] shadow-2xl shadow-black/50 transition-transform duration-150 ease-out ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-full min-h-0 flex-col">
            <div className="flex items-center justify-between gap-2 px-4 pb-4 pt-5">
              <div className="flex min-w-0 items-center gap-2.5">
                <img
                  src="/wallet-logo.jpeg"
                  alt="tracking logo"
                  className="h-10 w-10 shrink-0 rounded-xl object-cover ring-1 ring-white/10"
                />
                <div className="min-w-0">
                  <p className="truncate text-base font-bold tracking-tight text-white">tracking</p>
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-white/35">Finance</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close sidebar"
                tabIndex={open ? 0 : -1}
                onClick={onClose}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-white/55 transition-transform duration-100 ease-out hover:bg-white/5 hover:text-white active:scale-105"
              >
                <X size={17} />
              </button>
            </div>

            <nav className="space-y-1 px-3">
              <button
                type="button"
                aria-current={view === "home" ? "page" : undefined}
                tabIndex={open ? 0 : -1}
                onClick={() => handleSelectView("home")}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm! font-semibold transition-transform duration-100 ease-out active:scale-[0.98] ${
                  view === "home"
                    ? "bg-[#c7ff3d] text-[#0b0c0a]"
                    : "text-white/65 hover:bg-white/[0.05] hover:text-white"
                }`}
              >
                <House size={17} strokeWidth={2.1} className="shrink-0" />
                <span>Homepage</span>
              </button>
              <button
                type="button"
                aria-current={view === "analytics" ? "page" : undefined}
                tabIndex={open ? 0 : -1}
                onClick={() => handleSelectView("analytics")}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm! font-semibold transition-transform duration-100 ease-out active:scale-[0.98] ${
                  view === "analytics"
                    ? "bg-[#c7ff3d] text-[#0b0c0a]"
                    : "text-white/65 hover:bg-white/[0.05] hover:text-white"
                }`}
              >
                <BarChart3 size={17} strokeWidth={2.1} className="shrink-0" />
                <span>Analytics</span>
              </button>
              <button
                type="button"
                aria-current={view === "budgets" ? "page" : undefined}
                tabIndex={open ? 0 : -1}
                onClick={() => handleSelectView("budgets")}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm! font-semibold transition-transform duration-100 ease-out active:scale-[0.98] ${
                  view === "budgets"
                    ? "bg-[#c7ff3d] text-[#0b0c0a]"
                    : "text-white/65 hover:bg-white/[0.05] hover:text-white"
                }`}
              >
                <PiggyBank size={17} strokeWidth={2.1} className="shrink-0" />
                <span>Budgets</span>
              </button>
            </nav>

            <div className="mt-6 flex min-h-0 flex-1 flex-col px-3">
              <div className="flex items-center justify-between gap-2 px-1 pb-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/35">Wallets</p>
                <button
                  type="button"
                  tabIndex={open ? 0 : -1}
                  onClick={() => setIsNewWalletOpen(true)}
                  className="shrink-0 rounded-full border border-white/10 px-2.5 py-1 text-[10px]! font-semibold text-white/70 transition-transform duration-100 ease-out hover:bg-white/[0.06] hover:text-white active:scale-105"
                >
                  + New Wallet
                </button>
              </div>

              <div className="no-scrollbar min-h-0 flex-1 space-y-1 overflow-y-auto pb-4">
                {wallets.map((wallet) => {
                  const active = wallet.id === activeWalletId;
                  const editing = editingWalletId === wallet.id;
                  return (
                    <div
                      key={wallet.id}
                      className={`rounded-xl border px-2 py-2 transition-colors ${
                        active
                          ? "border-white/10 bg-white/[0.07]"
                          : "border-transparent hover:bg-white/[0.035]"
                      }`}
                    >
                      {editing ? (
                        <form onSubmit={submitRename} className="flex items-center gap-1.5">
                          <input
                            type="text"
                            autoFocus
                            autoComplete="off"
                            aria-label="Wallet name"
                            value={draftName}
                            onChange={(event) => setDraftName(event.target.value)}
                            onKeyDown={(event) => {
                              if (event.key === "Escape") {
                                event.stopPropagation();
                                cancelRename();
                              }
                            }}
                            className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#0b0c0a] px-2 py-1 text-xs! text-white outline-none focus:border-white/30"
                          />
                          <button
                            type="submit"
                            aria-label="Save wallet name"
                            disabled={!draftName.trim()}
                            className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-[#c7ff3d] text-[#0b0c0a] transition-transform duration-100 ease-out active:scale-105 disabled:opacity-30"
                          >
                            <Check size={12} strokeWidth={2.6} />
                          </button>
                          <button
                            type="button"
                            aria-label="Cancel rename"
                            onClick={cancelRename}
                            className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-white/50 transition-colors hover:bg-white/5 hover:text-white"
                          >
                            <X size={12} strokeWidth={2.4} />
                          </button>
                        </form>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            aria-current={active ? "true" : undefined}
                            tabIndex={open ? 0 : -1}
                            onClick={() => handleSelectWallet(wallet.id)}
                            className="flex min-w-0 flex-1 items-center gap-2 text-left"
                          >
                            <span
                              className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg ${
                                active ? "bg-[#c7ff3d] text-[#0b0c0a]" : "bg-white/[0.06] text-white/55"
                              }`}
                            >
                              <WalletIcon size={14} strokeWidth={2.2} />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span
                                className={`block truncate text-xs font-semibold ${
                                  active ? "text-white" : "text-white/75"
                                }`}
                              >
                                {wallet.name}
                              </span>
                            </span>
                            <span
                              className={`shrink-0 rounded-md px-1.5 py-0.5 text-[9px] font-bold tracking-wide ${
                                active ? "bg-[#c7ff3d] text-[#0b0c0a]" : "bg-white/[0.08] text-white/55"
                              }`}
                            >
                              {wallet.currency}
                            </span>
                          </button>
                          <div className="flex shrink-0 items-center gap-0.5">
                            <button
                              type="button"
                              aria-label={`Rename ${wallet.name}`}
                              title="Rename wallet"
                              tabIndex={open ? 0 : -1}
                              onClick={() => startRename(wallet)}
                              className="grid h-6 w-6 place-items-center rounded-md text-white/40 transition-colors hover:bg-white/10 hover:text-white"
                            >
                              <Pencil size={12} strokeWidth={2.2} />
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${wallet.name}`}
                              title={wallets.length <= 1 ? "At least one wallet is required" : "Delete wallet"}
                              tabIndex={open ? 0 : -1}
                              disabled={wallets.length <= 1}
                              onClick={() => handleDelete(wallet.id)}
                              className="grid h-6 w-6 place-items-center rounded-md text-white/40 transition-colors hover:bg-[#ff4f5e]/15 hover:text-[#ff4f5e] disabled:cursor-not-allowed disabled:opacity-25 disabled:hover:bg-transparent disabled:hover:text-white/40"
                            >
                              <Trash2 size={12} strokeWidth={2.2} />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-white/[0.06] px-4 py-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/35">Backup (JSON)</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  tabIndex={open ? 0 : -1}
                  onClick={handleExport}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 px-2.5 py-2 text-[11px]! font-semibold text-white/70 transition-transform duration-100 ease-out hover:bg-white/[0.05] hover:text-white active:scale-105"
                >
                  <Download size={13} strokeWidth={2.2} className="shrink-0" />
                  <span>Export Backup</span>
                </button>
                <button
                  type="button"
                  tabIndex={open ? 0 : -1}
                  onClick={handleImportClick}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 px-2.5 py-2 text-[11px]! font-semibold text-white/70 transition-transform duration-100 ease-out hover:bg-white/[0.05] hover:text-white active:scale-105"
                >
                  <Upload size={13} strokeWidth={2.2} className="shrink-0" />
                  <span>Import Backup</span>
                </button>
              </div>
              {backupMessage && (
                <p
                  role={backupMessage.type === "error" ? "alert" : "status"}
                  className={`mt-2 text-[11px] font-medium ${
                    backupMessage.type === "error" ? "text-[#ff4f5e]" : "text-[#c7ff3d]"
                  }`}
                >
                  {backupMessage.text}
                </p>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                aria-label="Import backup file"
                tabIndex={-1}
                onChange={handleImportFile}
                className="sr-only"
              />
            </div>
          </div>
        </aside>
      </div>

      {isNewWalletOpen &&
        createPortal(
          <NewWalletModal onClose={() => setIsNewWalletOpen(false)} onCreate={handleCreate} />,
          document.body,
        )}
    </>
  );
}
