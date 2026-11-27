import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { todayISO, monthKey, getEmiStats } from '../utils/finance'

const FinanceContext = createContext(null)
const STORAGE_KEY = 'finora-finance-v1'

const starterData = {
  transactions: [
    { id:'t1', type:'income', title:'Monthly salary', category:'Salary', amount:52000, date:todayISO(), note:'', createdAt:Date.now() },
    { id:'t2', type:'expense', title:'Groceries', category:'Food', amount:2800, date:todayISO(), note:'', createdAt:Date.now()-1000 },
    { id:'t3', type:'expense', title:'Fuel', category:'Transport', amount:1500, date:todayISO(), note:'', createdAt:Date.now()-2000 },
    { id:'t4', type:'income', title:'Freelance work', category:'Freelance', amount:6500, date:todayISO(), note:'', createdAt:Date.now()-3000 },
  ],
  emis: [
    { id:'e1', name:'Bike Loan', lender:'Bajaj Finance', loanAmount:100000, emiAmount:5000, startDate:'2026-04-05', tenure:20, paidInstallments:8, paidAmount:40000, nextDate:'2026-12-05', note:'' },
  ],
  openingBalances: {}
}

function readData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? { ...starterData, ...JSON.parse(saved) } : starterData
  } catch { return starterData }
}

export function FinanceProvider({ children }) {
  const [data, setData] = useState(readData)
  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(data)), [data])

  const addTransaction = (item) => setData(d => ({ ...d, transactions:[{ ...item, id:crypto.randomUUID(), createdAt:Date.now() }, ...d.transactions] }))
  const updateTransaction = (id, item) => setData(d => ({ ...d, transactions:d.transactions.map(t => t.id === id ? { ...t, ...item } : t) }))
  const deleteTransaction = (id) => setData(d => ({ ...d, transactions:d.transactions.filter(t => t.id !== id) }))
  const addEmi = (item) => setData(d => ({ ...d, emis:[{ ...item, id:crypto.randomUUID() }, ...d.emis] }))
  const updateEmi = (id, item) => setData(d => ({ ...d, emis:d.emis.map(e => e.id === id ? { ...e, ...item } : e) }))
  const deleteEmi = (id) => setData(d => ({ ...d, emis:d.emis.filter(e => e.id !== id) }))
  const recordEmiPayment = (emiId, payment) => setData(d => {
    const emi = d.emis.find(e => e.id === emiId)
    if (!emi) return d
    const updated = { ...emi, paidAmount:Number(emi.paidAmount || 0) + Number(payment.amount), paidInstallments:Math.min(Number(emi.tenure), Number(emi.paidInstallments || 0) + 1) }
    const transactions = [{ id:crypto.randomUUID(), type:'expense', title:`${emi.name} EMI payment`, category:'EMI', amount:Number(payment.amount), date:payment.date, note:payment.note || '', emiId, createdAt:Date.now() }, ...d.transactions]
    return { ...d, emis:d.emis.map(e => e.id === emiId ? updated : e), transactions }
  })
  const setOpeningBalance = (month, amount) => setData(d => ({ ...d, openingBalances:{ ...d.openingBalances, [month]:Number(amount) || 0 } }))
  const resetData = () => setData({ transactions:[], emis:[], openingBalances:{} })

  const value = useMemo(() => ({
    ...data, addTransaction, updateTransaction, deleteTransaction,
    addEmi, updateEmi, deleteEmi, recordEmiPayment, setOpeningBalance, resetData
  }), [data])
  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
}
export const useFinance = () => useContext(FinanceContext)

export function useFinanceSummary() {
  const { transactions, emis, openingBalances } = useFinance()
  const currentMonth = monthKey(todayISO())
  const thisMonth = transactions.filter(t => monthKey(t.date) === currentMonth)
  const income = thisMonth.filter(t => t.type === 'income').reduce((s,t) => s + Number(t.amount), 0)
  const expenses = thisMonth.filter(t => t.type === 'expense').reduce((s,t) => s + Number(t.amount), 0)
  const opening = Number(openingBalances[currentMonth] ?? 0)
  const previousMonth = new Date()
  previousMonth.setMonth(previousMonth.getMonth()-1)
  const previousKey = `${previousMonth.getFullYear()}-${String(previousMonth.getMonth()+1).padStart(2,'0')}`
  const previousTransactions = transactions.filter(t => monthKey(t.date) === previousKey)
  const previousIncome = previousTransactions.filter(t => t.type === 'income').reduce((s,t) => s + Number(t.amount), 0)
  const previousExpenses = previousTransactions.filter(t => t.type === 'expense').reduce((s,t) => s + Number(t.amount), 0)
  const previousOpening = Number(openingBalances[previousKey] ?? 0)
  const previousBalance = previousOpening + previousIncome - previousExpenses
  const balance = opening + income - expenses
  const monthlyEmi = emis.reduce((s,e) => s + (getEmiStats(e).balanceTenure > 0 ? Number(e.emiAmount) : 0), 0)
  return { income, expenses, balance, opening, previousBalance, monthlyEmi, activeEmis:emis.filter(e => getEmiStats(e).balanceTenure > 0).length }
}