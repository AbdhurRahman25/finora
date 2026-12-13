
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  Plus,
  CreditCard,
  CalendarDays,
  Wallet,
  CheckCircle2,
  History,
  Search,
  X,
  AlertTriangle,
  ChartNoAxesCombined,
} from 'lucide-react'

import { useFinance } from '../context/FinanceContext'
import { getProfile } from '../components/ProfileSetup'

import {
  getEmiStats,
  money,
  formatDate,
} from '../utils/finance'

import EmiForm from '../components/EmiForm'
import EmiPaymentForm from '../components/EmiPaymentForm'

export default function Dashboard() {
  const navigate = useNavigate()

  const {
    emis,
    addEmi,
    recordEmiPayment,
    deleteEmi,
  } = useFinance()

  const [showEmiForm, setShowEmiForm] = useState(false)
  const [selectedEmi, setSelectedEmi] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')

  const profile = getProfile()

  const firstName = profile?.name
    ? profile.name.trim().split(/\s+/)[0]
    : 'User'

  // Pending Amount
  const getPendingAmount = item => {
    if ((item.type || 'loan') === 'loan') {
      return getEmiStats(item).pendingAmount
    }

    if (item.type === 'finance') {
      if (item.frequency === '15 Days') {
        return Math.max(
          0,
          Number(
            item.balanceAmount ??
              (
                Number(item.payableAmount || 0) *
                Number(item.totalDue || 0) -
                Number(item.paidAmount || 0)
              )
          )
        )
      }

      return Math.max(
        0,
        Number(item.payableAmount || 0) -
          Number(item.paidAmount || 0)
      )
    }

    return Math.max(
      0,
      Number(item.totalAmount || 0) -
        Number(item.paidAmount || 0)
    )
  }

  // Add EMI
  const handleAddEmi = item => {
    addEmi(item)
    setShowEmiForm(false)
  }

  // Record EMI Payment
  const handleRecordPayment = payment => {
    if (!selectedEmi) return

    recordEmiPayment(selectedEmi.id, payment)
    setSelectedEmi(null)
  }

  // Delete EMI
  const handleDeleteEmi = () => {
    if (!deleteTarget) return

    deleteEmi(deleteTarget.id)
    setDeleteTarget(null)
  }

  // Sort Loan cards first by Start Date
  const sortedEmis = useMemo(() => {
    return [...emis].sort((a, b) => {
      const aIsLoan = (a.type || 'loan') === 'loan'
      const bIsLoan = (b.type || 'loan') === 'loan'

      if (aIsLoan && !bIsLoan) return -1
      if (!aIsLoan && bIsLoan) return 1

      if (aIsLoan && bIsLoan) {
        return String(a.startDate || '').localeCompare(
          String(b.startDate || '')
        )
      }

      return 0
    })
  }, [emis])

  // Search EMI records
  const filteredEmis = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()

    if (!query) return sortedEmis

    return sortedEmis.filter(item => {
      const searchableValues = [
        item.name,
        item.type,
        item.lender,
        item.frequency,
        item.startDate,
        formatDate(item.startDate),
        item.nextDate,
        formatDate(item.nextDate),
        item.loanAmount,
        item.emiAmount,
        item.payableAmount,
        item.totalAmount,
        item.paidAmount,
        getPendingAmount(item),
        money(item.loanAmount || 0),
        money(item.emiAmount || item.payableAmount || 0),
        money(getPendingAmount(item)),
      ]

      return searchableValues.some(value =>
        String(value ?? '').toLowerCase().includes(query)
      )
    })
  }, [sortedEmis, searchTerm])

  // Date display
  const today = new Date()

  const dateText = today.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
  })

  const weekday = today.toLocaleDateString('en-IN', {
    weekday: 'long',
  })

  return (
    <div className="space-y-6">

      {/* WELCOME CARD */}
      <section className="relative overflow-hidden rounded-3xl border border-white/80 bg-gradient-to-br from-emerald-400 via-blue-200 to-violet-400 px-6 py-5 shadow-[0_12px_40px_rgba(21,150,106,0.10)] backdrop-blur-xl sm:px-8 sm:py-6">
        <div className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full bg-emerald-200/30 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-16 -left-10 h-32 w-32 rounded-full bg-violet-200/30 blur-3xl" />

        <div className="relative">
          <h2 className="text-lg font-bold">
            <span className="finora-gradient-text">
              Hi {firstName}
            </span>
            <span className="ml-1">🤗</span>
          </h2>

          <h1 className="finora-gradient-text mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Welcome to FINORA
          </h1>

          <p className="mt-1 text-sm font-medium text-gray-600">
            Manage Your EMI Easily
          </p>

          <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-gray-600">
            <CalendarDays size={15} />
            <span>{dateText}</span>
            <span className="text-gray-400">|</span>
            <span>{weekday}</span>
          </div>
        </div>
      </section>

      {/* EMI MANAGER */}
      <section className="group relative overflow-hidden rounded-3xl border border-emerald-100/80 bg-gradient-to-br from-white to-emerald-300 p-5 shadow-[0_8px_30px_rgba(21,150,106,0.07)] backdrop-blur-xl transition-all duration-300 hover:border-emerald-200 hover:shadow-[0_18px_40px_rgba(21,150,106,0.15)] sm:p-6">
        <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-emerald-200/30 blur-3xl" />

        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CreditCard size={22} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-gray-900">
                EMI Manager
              </h2>

              <p className="text-xs text-gray-500 sm:text-sm">
                Add and manage your EMI details.
              </p>
            </div>
          </div>

          {/* ACTION BUTTONS */}
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3">
            <button
              onClick={() => setShowEmiForm(true)}
              className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-lg"
            >
              <Plus size={17} />
              Add New EMI
            </button>

            <button
              onClick={() => navigate('/records')}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-3 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-slate-700 hover:shadow-lg"
            >
              <History size={17} />
              View Records
            </button>

            <button
              onClick={() => navigate('/finance-status')}
              className="flex items-center justify-center gap-2 rounded-xl border border-indigo-300 bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-3 text-sm font-bold text-white shadow-md shadow-indigo-500/20 transition hover:-translate-y-0.5 hover:from-indigo-700 hover:to-violet-700 hover:shadow-lg"
            >
              <ChartNoAxesCombined size={18} />
              Finance Status
            </button>
          </div>
        </div>
      </section>

      {/* EMI SEARCH */}
      <section>
        <div className="group relative w-full rounded-2xl border border-white/20 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-blue-500/10 p-1 shadow-lg shadow-indigo-500/10 backdrop-blur-xl transition-all duration-300 ease-in-out hover:-translate-y-0.5 hover:border-indigo-400/50 hover:shadow-xl hover:shadow-indigo-500/20">
          <Search
            size={20}
            className="absolute left-5 top-1/2 -translate-y-1/2 text-indigo-500"
          />

          <input
            type="text"
            placeholder="Search EMI records..."
            value={searchTerm}
            onChange={event => setSearchTerm(event.target.value)}
            className="w-full rounded-xl border border-white/30 bg-white/40 py-3 pl-12 pr-4 text-gray-800 placeholder:text-gray-500 outline-none backdrop-blur-xl transition-all duration-300 hover:bg-white/60 focus:border-indigo-400 focus:bg-white/70 focus:ring-2 focus:ring-indigo-400/20"
          />
        </div>

        {searchTerm && (
          <p className="mt-2 text-xs text-gray-500">
            Showing {filteredEmis.length} matching records
          </p>
        )}
      </section>

      {/* EMI RECORDS */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Your EMI Records
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              All your EMI entries in one place.
            </p>
          </div>

          <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
            {filteredEmis.length} Records
          </span>
        </div>

        {/* EMI GRID */}
        {filteredEmis.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredEmis.map(item => {
              const pending = getPendingAmount(item)

              const isLoan = (item.type || 'loan') === 'loan'
              const isFinance = item.type === 'finance'

              const paymentAmount = isLoan
                ? item.emiAmount
                : item.payableAmount

              const canRecord = pending > 0

              const cardGradient = isLoan
                ? 'border-indigo-200 bg-gradient-to-br from-blue-100 via-indigo-100 to-violet-200'
                : isFinance
                  ? 'border-teal-200 bg-gradient-to-br from-teal-50 via-emerald-100 to-cyan-200'
                  : 'border-orange-200 bg-gradient-to-br from-amber-50 via-orange-100 to-rose-100'

              const iconStyle = isLoan
                ? 'bg-indigo-100 text-indigo-700'
                : isFinance
                  ? 'bg-teal-100 text-teal-700'
                  : 'bg-orange-100 text-orange-700'

              const badgeStyle = isLoan
                ? 'bg-indigo-100 text-indigo-700'
                : isFinance
                  ? 'bg-teal-100 text-teal-700'
                  : 'bg-orange-100 text-orange-700'

              return (
                <div
                  key={item.id}
                  className={`relative overflow-hidden rounded-2xl border ${cardGradient} p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg`}
                >
                  {/* CARD HEADER */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconStyle}`}>
                        <Wallet size={21} />
                      </div>

                      <div>
                        <h3 className="font-bold text-gray-900">
                          {item.name}
                        </h3>

                        <p className="mt-1 text-xs text-gray-600">
                          {isLoan
                            ? item.lender || 'Loan'
                            : isFinance
                              ? `${item.frequency} Finance`
                              : 'Other EMI'}
                        </p>
                      </div>
                    </div>

                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${badgeStyle}`}>
                      {item.type || 'Loan'}
                    </span>
                  </div>

                  {/* CARD DETAILS */}
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-white/60 p-3 backdrop-blur-sm">
                      <p className="text-xs text-gray-600">
                        {isLoan ? 'Monthly EMI' : 'Payment Amount'}
                      </p>

                      <p className="mt-1 text-lg font-bold text-gray-900">
                        {money(paymentAmount || 0)}
                      </p>
                    </div>

                    <div className="rounded-xl bg-rose-100/80 p-3">
                      <p className="text-xs text-rose-700">
                        Pending Amount
                      </p>

                      <p className="mt-1 text-lg font-bold text-rose-800">
                        {money(pending)}
                      </p>
                    </div>
                  </div>

                  {/* EXTRA DETAILS */}
                  <div className="mt-4 space-y-3 border-t border-gray-400/20 pt-4">
                    {isLoan && (
                      <>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">
                            Loan Amount
                          </span>

                          <span className="font-semibold text-gray-900">
                            {money(item.loanAmount)}
                          </span>
                        </div>

                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">
                            Installments
                          </span>

                          <span className="font-semibold text-gray-900">
                            {item.paidInstallments || 0} / {item.tenure}
                          </span>
                        </div>

                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">
                            EMI Start Date
                          </span>

                          <span className="font-semibold text-gray-900">
                            {formatDate(item.startDate)}
                          </span>
                        </div>

                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">
                            Next Payment
                          </span>

                          <span className="font-semibold text-gray-900">
                            {formatDate(item.nextDate)}
                          </span>
                        </div>
                      </>
                    )}

                    {isFinance && (
                      <>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">
                            Total Amount
                          </span>

                          <span className="font-semibold text-gray-900">
                            {money(item.totalAmount)}
                          </span>
                        </div>

                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">
                            Paid Amount
                          </span>

                          <span className="font-semibold text-teal-700">
                            {money(item.paidAmount)}
                          </span>
                        </div>
                      </>
                    )}

                    {!isLoan && !isFinance && (
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">
                          Start Date
                        </span>

                        <span className="font-semibold text-gray-900">
                          {formatDate(item.startDate)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* PAYMENT + DELETE */}
                  <div className="mt-5 flex gap-2">
                    <button
                      disabled={!canRecord}
                      onClick={() => setSelectedEmi(item)}
                      className="flex-[7] flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500"
                    >
                      <CheckCircle2 size={17} />
                      {canRecord ? 'Record EMI' : 'Completed'}
                    </button>

                    <button
                      onClick={() => setDeleteTarget(item)}
                      className="flex-[3] flex items-center justify-center gap-2 rounded-xl border border-rose-300 bg-rose-100 px-3 py-3 text-sm font-bold text-rose-700 transition hover:border-rose-400 hover:bg-rose-200"
                      aria-label={`Delete ${item.name}`}
                      title="Delete EMI"
                    >
                      <X size={19} />
                      <span className="hidden sm:inline">Delete</span>
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          /* EMPTY STATE */
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              {searchTerm ? (
                <Search size={27} />
              ) : (
                <CreditCard size={27} />
              )}
            </div>

            <h3 className="mt-4 font-bold text-gray-900">
              {searchTerm
                ? 'No Matching EMI Records'
                : 'No EMI Records Yet'}
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              {searchTerm
                ? 'Try another name, date or amount.'
                : 'Add your first EMI to get started.'}
            </p>

            {searchTerm ? (
              <button
                onClick={() => setSearchTerm('')}
                className="mt-5 rounded-xl bg-slate-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800"
              >
                Clear Search
              </button>
            ) : (
              <button
                onClick={() => setShowEmiForm(true)}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
              >
                <Plus size={17} />
                Add EMI
              </button>
            )}
          </div>
        )}
      </section>

      {/* ADD EMI MODAL */}
      {showEmiForm && (
        <EmiForm
          onClose={() => setShowEmiForm(false)}
          onSave={handleAddEmi}
        />
      )}

      {/* RECORD EMI MODAL */}
      {selectedEmi && (
        <EmiPaymentForm
          emi={selectedEmi}
          onClose={() => setSelectedEmi(null)}
          onSave={handleRecordPayment}
        />
      )}

      {/* DELETE CONFIRMATION */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 text-rose-600">
              <AlertTriangle size={28} />
            </div>

            <h2 className="mt-4 text-center text-lg font-extrabold text-gray-900">
              Are You Sure?
            </h2>

            <p className="mt-2 text-center text-sm text-gray-500">
              Are You Sure Delete This Record?
            </p>

            <p className="mt-2 text-center text-sm font-bold text-gray-800">
              {deleteTarget.name}
            </p>

            <p className="mt-2 text-center text-xs text-rose-500">
              This action cannot be undone.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm font-bold text-gray-700 transition hover:bg-gray-100"
              >
                Cancel
              </button>

              <button
                onClick={handleDeleteEmi}
                className="flex-1 rounded-xl bg-rose-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-rose-700"
              >
                OK, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
