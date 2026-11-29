
import { useState } from 'react'
import {
  Plus,
  CreditCard,
  CalendarDays,
  Pencil,
  Trash2,
  CircleDollarSign,
  CheckCircle2,
  WalletCards,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useFinance } from '../context/FinanceContext'
import {
  getEmiStats,
  money,
  formatDate,
} from '../utils/finance'
import EmiForm from '../components/EmiForm'
import EmiPaymentForm from '../components/EmiPaymentForm'
import StatCard from '../components/StatCard'

// Finance pending calculation
const getFinanceTotals = item => {
  const payableAmount = Number(item.payableAmount || 0)
  const paidAmount = Number(item.paidAmount || 0)

  const is15Days = item.frequency === '15 Days'

  const totalDue = is15Days
    ? Number(item.totalDue || 0)
    : 1

  const totalPayable = payableAmount * totalDue

  const pendingAmount = Math.max(
    0,
    totalPayable - paidAmount
  )

  const progress = totalPayable > 0
    ? Math.min(100, (paidAmount / totalPayable) * 100)
    : 0

  return {
    totalDue,
    totalPayable,
    paidAmount,
    pendingAmount,
    progress,
  }
}

export default function Emi() {
  const {
    emis,
    addEmi,
    updateEmi,
    deleteEmi,
    recordEmiPayment,
  } = useFinance()

  const [edit, setEdit] = useState(null)
  const [pay, setPay] = useState(null)

  const loans = emis.filter(item => (item.type || 'loan') === 'loan')
  const finances = emis.filter(item => item.type === 'finance')
  const others = emis.filter(item => item.type === 'other')

  const activeLoans = loans.filter(
    item => getEmiStats(item).balanceTenure > 0
  )

  const monthlyCommitment = activeLoans.reduce(
    (total, item) => total + Number(item.emiAmount || 0),
    0
  )

  const totalPaid = emis.reduce(
    (total, item) => total + Number(item.paidAmount || 0),
    0
  )

  const loanPending = loans.reduce(
    (total, item) => total + getEmiStats(item).pendingAmount,
    0
  )

  // 15 Days Finance: (Payable Amount × Total Due) - Paid Amount
  // Daily / Weekly: Payable Amount - Paid Amount
  const financePending = finances.reduce(
    (total, item) =>
      total + getFinanceTotals(item).pendingAmount,
    0
  )

  const otherPending = others.reduce(
    (total, item) => total + Number(item.totalAmount || 0),
    0
  )

  const totalPending = loanPending + financePending + otherPending

  const remove = id => {
    if (window.confirm('Delete this EMI record?')) {
      deleteEmi(id)
      toast.success('Record deleted')
    }
  }

  const openEdit = item => setEdit(item || {})

  const saveEmi = item => {
    if (edit?.id) updateEmi(edit.id, item)
    else addEmi(item)
  }

  const sectionTitle = (title, count) => (
    <div className="mb-3 flex items-center justify-between">
      <h3 className="font-[Manrope] text-lg font-bold">{title}</h3>
      <span className="rounded-full bg-[#1b2940] px-3 py-1 text-xs text-slate-400">
        {count} records
      </span>
    </div>
  )

  const actions = item => (
    <div className="flex gap-1">
      <button
        onClick={() => openEdit(item)}
        className="rounded-lg p-2 text-slate-400 hover:bg-slate-800"
        aria-label="Edit"
      >
        <Pencil size={16} />
      </button>

      <button
        onClick={() => remove(item.id)}
        className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-300"
        aria-label="Delete"
      >
        <Trash2 size={16} />
      </button>
    </div>
  )

  const LoanCard = ({ item }) => {
    const stats = getEmiStats(item)

    const percent = stats.totalPayable
      ? Math.min(100, (stats.paidAmount / stats.totalPayable) * 100)
      : 0

    return (
      <div className="panel p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-violet-400/10 p-3 text-violet-300">
              <WalletCards size={22} />
            </div>

            <div>
              <h4 className="font-[Manrope] font-bold">{item.name}</h4>
              <p className="text-xs text-slate-500">
                {item.lender || 'Lender not specified'}
              </p>
              <span className="mt-1 inline-block rounded-full bg-violet-400/10 px-2 py-1 text-[10px] font-bold text-violet-300">
                LOAN
              </span>
            </div>
          </div>

          {actions(item)}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-[#0d1728] p-3">
            <p className="text-xs text-slate-500">Monthly EMI</p>
            <p className="mt-1 text-xl font-extrabold">
              {money(item.emiAmount)}
            </p>
          </div>

          <div className="rounded-xl bg-[#0d1728] p-3">
            <p className="text-xs text-slate-500">Pending Amount</p>
            <p className="mt-1 text-xl font-extrabold text-rose-300">
              {money(stats.pendingAmount)}
            </p>
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex justify-between text-xs">
            <span className="text-slate-400">Repayment progress</span>
            <span className="font-bold text-emerald-300">
              {percent.toFixed(0)}%
            </span>
          </div>

          <div className="h-2.5 overflow-hidden rounded-full bg-[#0b1525]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-300"
              style={{ width: `${percent}%` }}
            />
          </div>

          <div className="mt-2 flex justify-between text-xs text-slate-500">
            <span>Paid {money(stats.paidAmount)}</span>
            <span>Scheduled {money(stats.totalPayable)}</span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-y-3 border-t border-[#29384e] pt-4 text-xs">
          <div>
            <p className="text-slate-500">Loan Amount</p>
            <p className="mt-1 font-semibold text-slate-200">
              {money(item.loanAmount)}
            </p>
          </div>

          <div>
            <p className="text-slate-500">Start Date</p>
            <p className="mt-1 font-semibold text-slate-200">
              {formatDate(item.startDate)}
            </p>
          </div>

          <div>
            <p className="text-slate-500">Tenure</p>
            <p className="mt-1 font-semibold text-slate-200">
              {item.tenure} months
            </p>
          </div>

          <div>
            <p className="text-slate-500">Balance Tenure</p>
            <p className="mt-1 font-semibold text-slate-200">
              {stats.balanceTenure} months
            </p>
          </div>

          <div>
            <p className="text-slate-500">Installments Paid</p>
            <p className="mt-1 font-semibold text-slate-200">
              {stats.paidInstallments}/{item.tenure}
            </p>
          </div>

          <div>
            <p className="text-slate-500">Next Payment</p>
            <p className="mt-1 font-semibold text-emerald-300">
              {formatDate(item.nextDate)}
            </p>
          </div>
        </div>

        <button
          disabled={!stats.balanceTenure}
          onClick={() => setPay(item)}
          className="btn-primary mt-5 w-full justify-center disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus size={16} />
          Record EMI Payment
        </button>
      </div>
    )
  }

  const FinanceCard = ({ item }) => {
    const stats = getFinanceTotals(item)
    const is15Days = item.frequency === '15 Days'

    return (
      <div className="panel p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h4 className="font-[Manrope] font-bold">{item.name}</h4>
            <p className="mt-1 text-xs text-slate-500">
              {item.frequency} Finance
            </p>
            <span className="mt-2 inline-block rounded-full bg-cyan-400/10 px-2 py-1 text-[10px] font-bold text-cyan-300">
              FINANCE
            </span>
          </div>

          {actions(item)}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-[#0d1728] p-3">
            <p className="text-xs text-slate-500">Total Amount</p>
            <p className="mt-1 font-bold">{money(item.totalAmount)}</p>
          </div>

          <div className="rounded-xl bg-[#0d1728] p-3">
            <p className="text-xs text-slate-500">Credited Amount</p>
            <p className="mt-1 font-bold">{money(item.creditedAmount)}</p>
          </div>

          <div className="rounded-xl bg-[#0d1728] p-3">
            <p className="text-xs text-slate-500">Payable Amount</p>
            <p className="mt-1 font-bold">{money(item.payableAmount)}</p>
          </div>

          <div className="rounded-xl bg-[#0d1728] p-3">
            <p className="text-xs text-slate-500">
              {is15Days ? 'Total Paid Amount' : 'Paid Amount'}
            </p>
            <p className="mt-1 font-bold text-emerald-300">
              {money(item.paidAmount)}
            </p>
          </div>

          {is15Days && (
            <div className="rounded-xl bg-[#0d1728] p-3">
              <p className="text-xs text-slate-500">Total Due</p>
              <p className="mt-1 font-bold">
                {stats.totalDue} dues
              </p>
            </div>
          )}

          <div className="rounded-xl bg-[#0d1728] p-3">
            <p className="text-xs text-slate-500">Balance Amount</p>
            <p className="mt-1 font-bold text-rose-300">
              {money(stats.pendingAmount)}
            </p>
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-2 flex justify-between text-xs">
            <span className="text-slate-400">Payment progress</span>
            <span className="text-emerald-300">
              {stats.progress.toFixed(0)}%
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-[#0b1525]">
            <div
              className="h-full rounded-full bg-emerald-400"
              style={{ width: `${stats.progress}%` }}
            />
          </div>

          <div className="mt-2 flex justify-between text-xs text-slate-500">
            <span>Paid {money(stats.paidAmount)}</span>
            <span>Total {money(stats.totalPayable)}</span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#29384e] pt-4 text-xs">
          <span className="text-slate-500">
            Start: {formatDate(item.startDate)}
          </span>

          <span className="font-bold text-rose-300">
            Pending: {money(stats.pendingAmount)}
          </span>
        </div>

        <button
          onClick={() => setPay(item)}
          disabled={stats.pendingAmount <= 0}
          className="btn-primary mt-4 w-full justify-center disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus size={16} />
          Record Payment
        </button>
      </div>
    )
  }

  const OtherCard = ({ item }) => (
    <div className="panel p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h4 className="font-[Manrope] font-bold">{item.name}</h4>
          <span className="mt-2 inline-block rounded-full bg-amber-400/10 px-2 py-1 text-[10px] font-bold text-amber-300">
            OTHER
          </span>
        </div>

        {actions(item)}
      </div>

      <div className="mt-4 rounded-xl bg-[#0d1728] p-3">
        <p className="text-xs text-slate-500">Total Amount</p>
        <p className="mt-1 text-xl font-extrabold">
          {money(item.totalAmount)}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#29384e] pt-4 text-xs">
        <span className="text-slate-500">
          Start: {formatDate(item.startDate)}
        </span>

        {item.note && (
          <span className="max-w-[55%] truncate text-slate-400">
            {item.note}
          </span>
        )}
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-slate-400">
            Stay ahead of every financial commitment
          </p>
          <h2 className="mt-1 font-[Manrope] text-2xl font-extrabold">
            EMI Management
          </h2>
        </div>

        <button className="btn-primary w-fit" onClick={() => openEdit({})}>
          <Plus size={17} /> Add EMI
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Active Loans"
          value={activeLoans.length}
          hint="Ongoing loan accounts"
          icon={CreditCard}
        />

        <StatCard
          title="Monthly Loan EMI"
          value={money(monthlyCommitment)}
          hint="Monthly loan commitment"
          type="balance"
          icon={CalendarDays}
        />

        <StatCard
          title="Total Amount Paid"
          value={money(totalPaid)}
          hint="Across all records"
          type="income"
          icon={CheckCircle2}
        />

        <StatCard
          title="Total Pending"
          value={money(totalPending)}
          hint="Remaining amounts"
          type="expense"
          icon={CircleDollarSign}
        />
      </div>

      <section>
        {sectionTitle('Loan', loans.length)}

        {loans.length ? (
          <div className="grid gap-4 xl:grid-cols-2">
            {loans.map(item => (
              <LoanCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="panel p-6 text-center text-sm text-slate-500">
            No Loan records yet.
          </div>
        )}
      </section>

      <section>
        {sectionTitle('Finance', finances.length)}

        {finances.length ? (
          <div className="grid gap-4 xl:grid-cols-2">
            {finances.map(item => (
              <FinanceCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="panel p-6 text-center text-sm text-slate-500">
            No Finance records yet.
          </div>
        )}
      </section>

      <section>
        {sectionTitle('Other', others.length)}

        {others.length ? (
          <div className="grid gap-4 xl:grid-cols-2">
            {others.map(item => (
              <OtherCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="panel p-6 text-center text-sm text-slate-500">
            No Other records yet.
          </div>
        )}
      </section>

      {edit && (
        <EmiForm
          initial={edit.id ? edit : undefined}
          onClose={() => setEdit(null)}
          onSave={saveEmi}
        />
      )}

      {pay && (
        <EmiPaymentForm
          emi={pay}
          onClose={() => setPay(null)}
          onSave={payment => recordEmiPayment(pay.id, payment)}
        />
      )}
    </div>
  )
}
