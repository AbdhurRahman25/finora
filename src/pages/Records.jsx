
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Search,
  History,
  CalendarDays,
  Wallet,
  Receipt,
} from 'lucide-react'

import { useFinance } from '../context/FinanceContext'
import { money, formatDate } from '../utils/finance'

export default function Records() {
  const navigate = useNavigate()

  const { transactions } = useFinance()

  const [searchTerm, setSearchTerm] = useState('')

  // EMI Payment History
  const emiPayments = useMemo(() => {
    return transactions
      .filter(item => item.emiId || item.category === 'EMI')
      .sort(
        (a, b) =>
          Number(b.createdAt || 0) - Number(a.createdAt || 0)
      )
  }, [transactions])

  // Search Records
  const filteredRecords = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()

    if (!query) return emiPayments

    return emiPayments.filter(item => {
      const values = [
        item.title,
        item.category,
        item.amount,
        money(item.amount || 0),
        item.date,
        formatDate(item.date),
        item.note,
      ]

      return values.some(value =>
        String(value ?? '').toLowerCase().includes(query)
      )
    })
  }, [emiPayments, searchTerm])

  // Total Paid
  const totalPaid = emiPayments.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  )

  return (
    <div className="space-y-6">

      {/* HEADER */}

      <section className="rounded-3xl border border-white/70 bg-gradient-to-br from-emerald-200 via-blue-100 to-violet-200 p-5 shadow-lg sm:p-7">

        <button
          onClick={() => navigate('/')}
          className="mb-5 inline-flex items-center gap-2 rounded-xl bg-white/60 px-4 py-2 text-sm font-bold text-gray-700 transition hover:bg-white"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </button>

        <div className="flex items-center gap-3">

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/60 text-emerald-700">
            <History size={25} />
          </div>

          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">
              EMI Records
            </h1>

            <p className="mt-1 text-sm text-gray-600">
              Your complete EMI payment history.
            </p>
          </div>

        </div>

      </section>


      {/* TOTAL PAYMENT CARD */}

      <section className="rounded-2xl border border-emerald-100 bg-gradient-to-r from-emerald-50 to-teal-100 p-5 shadow-sm">

        <div className="flex items-center justify-between">

          <div>
            <p className="text-sm font-medium text-gray-600">
              Total EMI Paid
            </p>

            <h2 className="mt-2 text-2xl font-extrabold text-emerald-800">
              {money(totalPaid)}
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {emiPayments.length} payment records
            </p>
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/70 text-emerald-600">
            <Wallet size={24} />
          </div>

        </div>

      </section>


      {/* SEARCH BAR */}

      <section>

        <div className="group relative rounded-2xl border border-white/30 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-blue-500/10 p-1 shadow-lg backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-400/50 hover:shadow-indigo-500/20">

          <Search
            size={20}
            className="absolute left-5 top-1/2 -translate-y-1/2 text-indigo-500"
          />

          <input
            type="text"
            placeholder="Search payment records..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-white/30 bg-white/50 py-3 pl-12 pr-4 text-gray-800 outline-none backdrop-blur-xl transition-all duration-300 placeholder:text-gray-500 hover:bg-white/70 focus:border-indigo-400 focus:bg-white/80 focus:ring-2 focus:ring-indigo-400/20"
          />

        </div>

        {searchTerm && (
          <p className="mt-2 text-xs text-gray-500">
            Showing {filteredRecords.length} matching records
          </p>
        )}

      </section>


      {/* RECORD LIST */}

      <section className="space-y-4">

        <div className="flex items-center justify-between">

          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Payment History
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              All your recorded EMI payments.
            </p>
          </div>

          <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
            {filteredRecords.length} Records
          </span>

        </div>


        {filteredRecords.length > 0 ? (

          <div className="space-y-3">

            {filteredRecords.map(item => (

              <div
                key={item.id}
                className="group rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-500/10 sm:p-5"
              >

                <div className="flex items-center justify-between gap-3">

                  <div className="flex min-w-0 items-center gap-3">

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition group-hover:bg-emerald-100">
                      <Receipt size={21} />
                    </div>

                    <div className="min-w-0">

                      <h3 className="truncate font-bold text-gray-900">
                        {item.title || 'EMI Payment'}
                      </h3>

                      <p className="mt-1 text-xs text-gray-500">
                        EMI Payment
                      </p>

                    </div>

                  </div>

                  <p className="shrink-0 text-base font-extrabold text-emerald-700 sm:text-lg">
                    {money(item.amount)}
                  </p>

                </div>


                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3">

                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <CalendarDays size={15} />
                    {formatDate(item.date)}
                  </div>

                  {item.note && (
                    <p className="text-xs text-gray-500">
                      {item.note}
                    </p>
                  )}

                </div>

              </div>

            ))}

          </div>

        ) : (

          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-12 text-center">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <History size={27} />
            </div>

            <h3 className="mt-4 font-bold text-gray-900">
              {searchTerm
                ? 'No Matching Records'
                : 'No Payment Records Yet'}
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              {searchTerm
                ? 'Try another name, date or amount.'
                : 'Your EMI payments will appear here after recording a payment.'}
            </p>

            {searchTerm ? (

              <button
                onClick={() => setSearchTerm('')}
                className="mt-5 rounded-xl bg-slate-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800"
              >
                Clear Search
              </button>

            ) : (

              <button
                onClick={() => navigate('/')}
                className="mt-5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
              >
                Go to Dashboard
              </button>

            )}

          </div>

        )}

      </section>

    </div>
  )
}
