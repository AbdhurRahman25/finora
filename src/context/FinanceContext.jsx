
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  todayISO,
  monthKey,
  getEmiStats,
  getCurrentNextDate,
  addMonths,
} from '../utils/finance'

const FinanceContext = createContext(null)
const STORAGE_KEY = 'finora-finance-v1'

const createId = () =>
  globalThis.crypto?.randomUUID?.() ||
  `id-${Date.now()}-${Math.random().toString(36).slice(2)}`

const starterData = {
  transactions: [
    {
      id: 't1',
      type: 'income',
      title: 'Monthly salary',
      category: 'Salary',
      amount: 52000,
      date: todayISO(),
      note: '',
      createdAt: Date.now(),
    },
    {
      id: 't2',
      type: 'expense',
      title: 'Groceries',
      category: 'Food',
      amount: 2800,
      date: todayISO(),
      note: '',
      createdAt: Date.now() - 1000,
    },
    {
      id: 't3',
      type: 'expense',
      title: 'Fuel',
      category: 'Transport',
      amount: 1500,
      date: todayISO(),
      note: '',
      createdAt: Date.now() - 2000,
    },
    {
      id: 't4',
      type: 'income',
      title: 'Freelance work',
      category: 'Freelance',
      amount: 6500,
      date: todayISO(),
      note: '',
      createdAt: Date.now() - 3000,
    },
  ],
  emis: [
    {
      id: 'e1',
      type: 'loan',
      name: 'Bike Loan',
      lender: 'Bajaj Finance',
      loanAmount: 100000,
      emiAmount: 5000,
      startDate: '2026-04-05',
      tenure: 20,
      paidInstallments: 8,
      paidAmount: 40000,
      nextDate: '2026-12-05',
      note: '',
    },
  ],
  openingBalances: {},
}

function normalizeEmi(emi) {
  const type = emi.type || 'loan'

  if (type === 'loan') {
    return {
      ...emi,
      type: 'loan',
      loanAmount: Number(emi.loanAmount) || 0,
      emiAmount: Number(emi.emiAmount) || 0,
      tenure: Number(emi.tenure) || 0,
      paidInstallments: Number(emi.paidInstallments) || 0,
      paidAmount: Number(emi.paidAmount) || 0,
      nextDate: getCurrentNextDate(emi.nextDate || todayISO()),
    }
  }

  if (type === 'finance') {
    return {
      ...emi,
      type: 'finance',
      totalAmount: Number(emi.totalAmount) || 0,
      creditedAmount: Number(emi.creditedAmount) || 0,
      payableAmount: Number(emi.payableAmount) || 0,
      paidAmount: Number(emi.paidAmount) || 0,
    }
  }

  return {
    ...emi,
    type: 'other',
    totalAmount: Number(emi.totalAmount) || 0,
  }
}

function readData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (!saved) {
      return {
        transactions: [...starterData.transactions],
        emis: starterData.emis.map(normalizeEmi),
        openingBalances: {},
      }
    }

    const parsed = JSON.parse(saved)

    return {
      transactions: Array.isArray(parsed.transactions)
        ? parsed.transactions
        : [],
      emis: Array.isArray(parsed.emis)
        ? parsed.emis.map(normalizeEmi)
        : [],
      openingBalances: parsed.openingBalances || {},
    }
  } catch {
    return {
      transactions: [...starterData.transactions],
      emis: starterData.emis.map(normalizeEmi),
      openingBalances: {},
    }
  }
}

export function FinanceProvider({ children }) {
  const [data, setData] = useState(readData)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }, [data])

  const addTransaction = item => {
    setData(current => ({
      ...current,
      transactions: [
        { ...item, id: createId(), createdAt: Date.now() },
        ...current.transactions,
      ],
    }))
  }

  const updateTransaction = (id, item) => {
    setData(current => ({
      ...current,
      transactions: current.transactions.map(transaction =>
        transaction.id === id ? { ...transaction, ...item } : transaction
      ),
    }))
  }

  const deleteTransaction = id => {
    setData(current => ({
      ...current,
      transactions: current.transactions.filter(item => item.id !== id),
    }))
  }

  const addEmi = item => {
    setData(current => ({
      ...current,
      emis: [
        normalizeEmi({ ...item, id: createId(), createdAt: Date.now() }),
        ...current.emis,
      ],
    }))
  }

  const updateEmi = (id, item) => {
    setData(current => ({
      ...current,
      emis: current.emis.map(existing => {
        if (existing.id !== id) return existing

        const updated = { ...existing, ...item }

        // Existing Loan due dates are controlled by the app after creation.
        if (existing.type === 'loan') {
          updated.nextDate = existing.nextDate
        }

        return normalizeEmi(updated)
      }),
    }))
  }

  const deleteEmi = id => {
    setData(current => ({
      ...current,
      emis: current.emis.filter(item => item.id !== id),
    }))
  }

  const recordEmiPayment = (emiId, payment) => {
    setData(current => {
      const emi = current.emis.find(item => item.id === emiId)
      if (!emi) return current

      const amount = Number(payment.amount) || 0
      if (amount <= 0) return current

      const updatedEmis = current.emis.map(item => {
        if (item.id !== emiId) return item

        if (item.type === 'loan' || !item.type) {
          const currentDueDate = getCurrentNextDate(
            item.nextDate || todayISO()
          )

          return {
            ...item,
            paidAmount: Number(item.paidAmount || 0) + amount,
            paidInstallments: Math.min(
              Number(item.tenure || 0),
              Number(item.paidInstallments || 0) + 1
            ),
            nextDate: addMonths(currentDueDate, 1),
          }
        }

        if (item.type === 'finance') {
          return {
            ...item,
            paidAmount: Number(item.paidAmount || 0) + amount,
          }
        }

        return item
      })

      const paymentTransaction = {
        id: createId(),
        type: 'expense',
        title: `${emi.name || 'EMI'} payment`,
        category: 'EMI',
        amount,
        date: payment.date || todayISO(),
        note: payment.note || '',
        createdAt: Date.now(),
        emiId,
      }

      return {
        ...current,
        emis: updatedEmis,
        transactions: [paymentTransaction, ...current.transactions],
      }
    })
  }

  const setOpeningBalance = (month, amount) => {
    setData(current => ({
      ...current,
      openingBalances: {
        ...current.openingBalances,
        [month]: Number(amount) || 0,
      },
    }))
  }

  const resetData = () => {
    setData({
      transactions: [],
      emis: [],
      openingBalances: {},
    })
  }

  const value = useMemo(
    () => ({
      ...data,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addEmi,
      updateEmi,
      deleteEmi,
      recordEmiPayment,
      setOpeningBalance,
      resetData,
    }),
    [data]
  )

  return (
    <FinanceContext.Provider value={value}>
      {children}
    </FinanceContext.Provider>
  )
}

export const useFinance = () => {
  const context = useContext(FinanceContext)

  if (!context) {
    throw new Error('useFinance must be used inside FinanceProvider')
  }

  return context
}

export function useFinanceSummary() {
  const { transactions, emis, openingBalances } = useFinance()

  const currentMonth = monthKey(todayISO())
  const thisMonth = transactions.filter(
    transaction => monthKey(transaction.date) === currentMonth
  )

  const income = thisMonth
    .filter(transaction => transaction.type === 'income')
    .reduce((total, transaction) => total + Number(transaction.amount || 0), 0)

  const expenses = thisMonth
    .filter(transaction => transaction.type === 'expense')
    .reduce((total, transaction) => total + Number(transaction.amount || 0), 0)

  const opening = Number(openingBalances[currentMonth] ?? 0)

  const previousMonthDate = new Date()
  previousMonthDate.setDate(1)
  previousMonthDate.setMonth(previousMonthDate.getMonth() - 1)

  const previousMonth = monthKey(
    `${previousMonthDate.getFullYear()}-${String(
      previousMonthDate.getMonth() + 1
    ).padStart(2, '0')}-01`
  )

  const previousTransactions = transactions.filter(
    transaction => monthKey(transaction.date) === previousMonth
  )

  const previousIncome = previousTransactions
    .filter(transaction => transaction.type === 'income')
    .reduce((total, transaction) => total + Number(transaction.amount || 0), 0)

  const previousExpenses = previousTransactions
    .filter(transaction => transaction.type === 'expense')
    .reduce((total, transaction) => total + Number(transaction.amount || 0), 0)

  const previousOpening = Number(openingBalances[previousMonth] ?? 0)
  const previousBalance = previousOpening + previousIncome - previousExpenses
  const balance = opening + income - expenses

  const activeLoans = emis.filter(item => {
    const stats = getEmiStats(item)
    return (item.type || 'loan') === 'loan' && stats.balanceTenure > 0
  })

  const monthlyEmi = activeLoans.reduce(
    (total, item) => total + Number(item.emiAmount || 0),
    0
  )

  return {
    income,
    expenses,
    balance,
    opening,
    previousBalance,
    monthlyEmi,
    activeEmis: activeLoans.length,
    monthlyIncome: income,
    monthlyExpenses: expenses,
    currentBalance: balance,
  }
}
