
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Wallet,
  BadgeCheck,
  Hourglass,
  Files,
  TrendingUp,
} from 'lucide-react'

import { useFinance } from '../context/FinanceContext'
import { getEmiStats, money } from '../utils/finance'

export default function FinanceStatus() {
  const navigate = useNavigate()
  const { emis } = useFinance()

  const totals = emis.reduce(
    (result, item) => {
      const type = item.type || 'loan'

      const paid = Number(item.paidAmount || 0)
      let borrowed = 0
      let balance = 0

      if (type === 'loan') {
        borrowed = Number(item.loanAmount || 0)
        balance = Math.max(
          0,
          Number(getEmiStats(item).pendingAmount || 0)
        )
      } else if (type === 'finance') {
        borrowed = Number(item.creditedAmount || 0)

        if (item.frequency === '15 Days') {
          balance = Math.max(
            0,
            Number(item.payableAmount || 0) *
              Number(item.totalDue || 0) -
              paid
          )
        } else {
          balance = Math.max(
            0,
            Number(item.payableAmount || 0) - paid
          )
        }
      } else {
        borrowed = Number(item.totalAmount || 0)
        balance = Math.max(
          0,
          Number(item.totalAmount || 0) - paid
        )
      }

      result.borrowed += borrowed
      result.paid += paid
      result.balance += balance
      result.count += 1

      return result
    },
    {
      borrowed: 0,
      paid: 0,
      balance: 0,
      count: 0,
    }
  )

  const cards = [
    {
      title: 'Total Loan & Finance Amount',
      value: money(totals.borrowed),
      description: 'Total amount received and recorded',
      icon: Wallet,
      gradient: 'from-blue-950/90 via-indigo-950/80 to-slate-950/90',
      border: 'border-blue-400/50 hover:border-blue-300',
      iconStyle: 'bg-blue-500/25 text-blue-300',
      valueStyle: 'text-cyan-300',
    },
    {
      title: 'Paid Amount',
      value: money(totals.paid),
      description: 'Total amount paid until now',
      icon: BadgeCheck,
      gradient: 'from-emerald-950/90 via-teal-950/80 to-slate-950/90',
      border: 'border-emerald-400/50 hover:border-emerald-300',
      iconStyle: 'bg-emerald-500/25 text-emerald-300',
      valueStyle: 'text-emerald-300',
    },
    {
      title: 'Balance Amount',
      value: money(totals.balance),
      description: 'Total amount remaining to be paid',
      icon: Hourglass,
      gradient: 'from-rose-950/90 via-pink-950/80 to-slate-950/90',
      border: 'border-rose-400/50 hover:border-rose-300',
      iconStyle: 'bg-rose-500/25 text-rose-300',
      valueStyle: 'text-rose-300',
    },
    {
      title: 'Total Count',
      value: totals.count,
      description: 'Total Loan, Finance and Other entries',
      icon: Files,
      gradient: 'from-purple-950/90 via-violet-950/80 to-slate-950/90',
      border: 'border-purple-400/50 hover:border-purple-300',
      iconStyle: 'bg-purple-500/25 text-purple-300',
      valueStyle: 'text-violet-300',
    },
  ]

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <section className="relative overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-br from-[#17243a] via-[#111c2e] to-[#0b1424] p-5 shadow-xl sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-blue-500/15 blur-3xl" />

        <div className="relative">
          <button
            onClick={() => navigate('/')}
            className="mb-5 inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-sm font-bold text-white transition hover:border-white/40 hover:bg-white/20"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </button>

          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-blue-300/30 bg-blue-500/20 text-blue-300">
              <TrendingUp size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Finance Status
              </h1>
              <p className="mt-1 text-sm font-medium text-slate-200">
                Complete overview of your loans and finances.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SUMMARY CARDS */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {cards.map(card => {
          const Icon = card.icon

          return (
            <div
              key={card.title}
              className={`
                group relative overflow-hidden rounded-2xl
                border bg-gradient-to-br ${card.gradient}
                ${card.border}
                p-5 shadow-lg shadow-black/30
                backdrop-blur-xl
                transition-all duration-300
                hover:-translate-y-1 hover:shadow-xl hover:shadow-black/40
              `}
            >
              <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/[0.06] blur-2xl transition-all duration-300 group-hover:bg-white/[0.10]" />

              <div className="relative">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold leading-relaxed text-white">
                      {card.title}
                    </p>

                    <h2
                      className={`mt-4 break-words text-2xl font-black tracking-tight sm:text-3xl ${card.valueStyle}`}
                    >
                      {card.value}
                    </h2>
                  </div>

                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/15 ${card.iconStyle} transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}
                  >
                    <Icon size={24} strokeWidth={2.5} />
                  </div>
                </div>

                <p className="mt-4 text-xs font-semibold text-slate-200">
                  {card.description}
                </p>
              </div>
            </div>
          )
        })}
      </section>

      {/* EMPTY / INFO */}
      {emis.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-500 bg-slate-900/80 px-5 py-10 text-center">
          <Files className="mx-auto text-slate-300" size={32} />

          <h3 className="mt-3 font-bold text-white">
            No Finance Records Yet
          </h3>

          <p className="mt-2 text-sm font-medium text-slate-300">
            Add a Loan, Finance or Other entry to see your status.
          </p>

          <button
            onClick={() => navigate('/')}
            className="mt-5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-500"
          >
            Add New EMI
          </button>
        </div>
      )}
    </div>
  )
}
