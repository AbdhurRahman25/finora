# Finora — Personal Finance Tracker

A responsive React + Vite + Tailwind CSS personal finance tracker.

## Features
- Dashboard with monthly balance, income, expenses and EMI overview
- Add, edit, delete income and expense transactions
- EMI accounts with loan amount, start date, total tenure, paid installments, paid amount, pending amount and next payment date
- Record EMI payments (automatically creates one expense transaction)
- Weekly cash-flow view
- Monthly reports, category breakdown and CSV export
- JSON backup and restore
- LocalStorage persistence

## Requirements
- Node.js 18 or later
- npm

## Run locally
```bash
npm install
npm run dev
```
Open the local URL printed by Vite, usually http://localhost:5173.

## Production build
```bash
npm run build
npm run preview
```

## Important notes
- This version is frontend-only. Data is saved in the current browser's LocalStorage.
- LocalStorage does not sync between devices or browsers. Use Settings → Export backup regularly.
- EMI pending amount is calculated as `monthly EMI × total tenure − paid amount`. This is the scheduled installment total, not the lender's exact foreclosure balance or principal outstanding.
- The monthly balance uses the manually maintained opening balance for that month plus recorded income minus recorded expenses. Opening balance editing can be added in a later iteration.
- Sample entries are included on first launch so the dashboard is not empty. Delete them and enter your own records.
- This is a personal tracking tool, not a bank-connected accounting system.
