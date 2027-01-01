# tracking

A fast, offline-first personal finance tracker built with React, Vite, and Tailwind CSS. Designed with a minimalist dark UI, multi-wallet isolation, and mobile-first quick entry.

## Features

- **Multi-Wallet Support:** Create, rename, and delete isolated wallets. Each wallet locks its own currency (`USD`, `IDR`, or `EUR`) and maintains separate accounts (`Cash`, `Bank`, `E-Wallet`) and transaction history—no live exchange rate conversion required.
- **Quick Entry:** Record income and expenses immediately above the fold with preset categories (`Food`, `Transport`, `Shopping`, `Other`), custom labels, and decimal-aware currency inputs.
- **Transfers & Editing:** Move balances between accounts within a wallet, edit or delete past entries, and pick exact dates/times with quick presets (`Now`, `Yesterday`).
- **Cashflow Chart:** Interactive area/line chart built with Recharts tracking income vs. expense across `This Week`, `This Month`, and `This Year`.
- **Monthly Recap (Analytics):** Card-stack monthly summaries per wallet (excluding transfers) with a detail modal featuring Income and Expense donut breakdown charts.
- **Slide-Over Navigation:** Fast hamburger drawer with black fade backdrop accessible across desktop and mobile viewports.
- **Offline-First Persistence:** All data stays locally in `localStorage` (`tracking:finance:v2`) with zero backend dependencies.

## Tech Stack

- **Framework:** React + Vite + TypeScript
- **Styling:** Tailwind CSS
- **Charts:** Recharts
- **Icons:** Lucide React
- **Formatting:** Native `Intl.NumberFormat` API

## Getting Started

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
```

## Notes

- Data is stored locally in your browser. Clearing site storage will reset your wallets and transactions.
- Switching between wallets changes the active currency and recap data without merging balances.
