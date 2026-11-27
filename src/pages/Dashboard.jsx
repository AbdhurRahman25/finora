
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  Wallet,
  CreditCard,
  ArrowRight,
  CalendarClock,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Bar,
  BarChart,
  Cell,
} from 'recharts'
import { useFinance, useFinanceSummary } from '../context/FinanceContext'
import {
  money,
  todayISO,
  monthKey,
  getEmiStats,
  formatDate,
} from '../utils/finance'
import { getProfile } from '../components/ProfileSetup'
import StatCard from '../components/StatCard'
import TransactionForm from '../components/TransactionForm'

export default function Dashboard() {
  const { transactions, emis, addTransaction } = useFinance()
  const summary = useFinanceSummary()
  const [showAdd, setShowAdd] = useState(false)

  const profile = getProfile()
  const currentMonth = monthKey(todayISO())

  const monthly = transactions.filter(
    transaction => monthKey(transaction.date) === currentMonth
  )

  const chartData = useMemo(
    () =>
      Array.from({ length: 6 }, (_, index) => {
        const date = new Date()
        date.setDate(1)
        date.setMonth(date.getMonth() - (5 - index))

        const key = `${date.getFullYear()}-${String(
          date.getMonth() + 1
        ).padStart(2, '0')}`

        const list = transactions.filter(
          transaction => monthKey(transaction.date) === key
        )

        return {
          month: date.toLocaleDateString('en-IN', { month: 'short' }),
          Income: list
            .filter(transaction => transaction.type === 'income')
            .reduce((total, transaction) => total + Number(transaction.amount || 0), 0),
          Expense: list
            .filter(transaction => transaction.type === 'expense')
            .reduce((total, transaction) => total + Number(transaction.amount || 0), 0),
        }
      }),
    [transactions]
  )

  const recent = [...transactions]
    .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0))
    .slice(0, 5)

  const activeLoans = emis.filter(
    item =>
      (item.type || 'loan') === 'loan' &&
      getEmiStats(item).balanceTenure > 0
  )

  const categoryData = Object.entries(
    monthly
      .filter(transaction => transaction.type === 'expense')
      .reduce((result, transaction) => {
        result[transaction.category] =
          (result[transaction.category] || 0) + Number(transaction.amount || 0)
        return result
      }, {})
  ).map(([name, value]) => ({ name, value }))

  const colors = [
    '#32c997',
    '#6d8df5',
    '#e9a65b',
    '#c084fc',
    '#f07891',
    '#58b9d4',
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-slate-400">
            Here is your financial snapshot
          </p>
          <h2 className="mt-1 font-[Manrope] text-2xl font-extrabold sm:text-3xl">
            {profile?.name ? `Hello, ${profile.name}` : 'Good to see you'}
            <span className="ml-2 text-emerald-400">👋</span>
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </p>
        </div>

        <button className="btn-primary w-fit" onClick={() => setShowAdd(true)}>
          <Plus size={17} /> Add transaction
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="This Month Balance"
          value={money(summary.balance)}
          hint="Opening balance + income − expenses"
          type="balance"
          icon={Wallet}
        />
        <StatCard
          title="Total Income"
          value={money(summary.income)}
          hint="Income received this month"
          type="income"
          icon={ArrowDownLeft}
        />
        <StatCard
          title="Total Expenses"
          value={money(summary.expenses)}
          hint="Expenses recorded this month"
          type="expense"
          icon={ArrowUpRight}
        />
        <StatCard
          title="Past Month Closing Balance"
          value={money(summary.previousBalance)}
          hint="Previous month's calculated balance"
          type="neutral"
          icon={CreditCard}
        />
        <StatCard
          title="Monthly EMI Commitment"
          value={money(summary.monthlyEmi)}
          hint={`${summary.activeEmis} active Loan accounts`}
          type="neutral"
          icon={CreditCard}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.65fr_1fr]">
        <section className="panel p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h3 className="font-[Manrope] font-bold">Cash Flow</h3>
              <p className="mt-1 text-xs text-slate-500">
                Income vs expenses · Last 6 months
              </p>
            </div>
            <span className="rounded-lg bg-[#0d1728] px-3 py-1.5 text-xs text-slate-400">
              6 months
            </span>
          </div>

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#32c997" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#32c997" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f07891" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#f07891" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#26354b" strokeDasharray="3 5" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: '#8190a6', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#8190a6', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={value =>
                    value >= 1000 ? `₹${value / 1000}k` : value
                  }
                />
                <Tooltip
                  contentStyle={{
                    background: '#142137',
                    border: '1px solid #34445d',
                    borderRadius: 12,
                    color: '#fff',
                  }}
                  formatter={value => money(value)}
                />
                <Area
                  type="monotone"
                  dataKey="Income"
                  stroke="#32c997"
                  strokeWidth={2.5}
                  fill="url(#incomeFill)"
                />
                <Area
                  type="monotone"
                  dataKey="Expense"
                  stroke="#f07891"
                  strokeWidth={2.5}
                  fill="url(#expenseFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 flex gap-5 text-xs">
            <span className="flex items-center gap-2 text-slate-400">
              <i className="h-2 w-2 rounded-full bg-emerald-400" /> Income
            </span>
            <span className="flex items-center gap-2 text-slate-400">
              <i className="h-2 w-2 rounded-full bg-rose-400" /> Expenses
            </span>
          </div>
        </section>

        <section className="panel p-5 sm:p-6">
          <div className="mb-4">
            <h3 className="font-[Manrope] font-bold">Expense Breakdown</h3>
            <p className="mt-1 text-xs text-slate-500">
              Category-wise · This month
            </p>
          </div>

          {categoryData.length ? (
            <>
              <div className="h-[190px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={categoryData}
                    layout="vertical"
                    margin={{ left: 0, right: 12 }}
                  >
                    <XAxis type="number" hide />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={88}
                      tick={{ fill: '#aab6c8', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: '#142137',
                        border: '1px solid #34445d',
                        borderRadius: 12,
                      }}
                      formatter={value => money(value)}
                    />
                    <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                      {categoryData.map((item, index) => (
                        <Cell
                          key={item.name}
                          fill={colors[index % colors.length]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="mt-2 text-xs text-slate-500">
                {categoryData.length} spending categories
              </p>
            </>
          ) : (
            <div className="flex h-[220px] items-center justify-center text-sm text-slate-500">
              No expenses recorded this month
            </div>
          )}
        </section>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.35fr_1fr]">
        <section className="panel p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-[Manrope] font-bold">Recent Transactions</h3>
              <p className="mt-1 text-xs text-slate-500">
                Your latest money activity
              </p>
            </div>
            <Link
              to="/transactions"
              className="flex items-center gap-1 text-xs font-bold text-emerald-300"
            >
              View all <ArrowRight size={14} />
            </Link>
          </div>

          {recent.length ? (
            <div>
              {recent.map(transaction => (
                <div
                  key={transaction.id}
                  className="table-row flex items-center gap-3 py-3 last:border-0"
                >
                  <div
                    className={`rounded-xl p-2.5 ${
                      transaction.type === 'income'
                        ? 'bg-emerald-400/10 text-emerald-300'
                        : 'bg-rose-400/10 text-rose-300'
                    }`}
                  >
                    {transaction.type === 'income' ? (
                      <ArrowDownLeft size={18} />
                    ) : (
                      <ArrowUpRight size={18} />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-200">
                      {transaction.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {transaction.category} · {formatDate(transaction.date)}
                    </p>
                  </div>

                  <p
                    className={`text-sm font-bold ${
                      transaction.type === 'income'
                        ? 'text-emerald-300'
                        : 'text-slate-200'
                    }`}
                  >
                    {transaction.type === 'income' ? '+' : '−'}
                    {money(transaction.amount)}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-10 text-center text-sm text-slate-500">
              No transactions yet. Add your first transaction.
            </p>
          )}
        </section>

        <section className="panel p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-[Manrope] font-bold">Loan Overview</h3>
              <p className="mt-1 text-xs text-slate-500">
                Your active loan commitments
              </p>
            </div>
            <Link to="/emi" className="text-xs font-bold text-emerald-300">
              Manage
            </Link>
          </div>

          {activeLoans.length ? (
            activeLoans.slice(0, 3).map(item => {
              const stats = getEmiStats(item)
              const percent = stats.totalPayable
                ? Math.min(100, (stats.paidAmount / stats.totalPayable) * 100)
                : 0

              return (
                <div key={item.id} className="mb-5 last:mb-0">
                  <div className="flex justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{item.name}</p>
                      <p className="text-xs text-slate-500">
                        {item.lender || 'Lender not specified'}
                      </p>
                    </div>
                    <p className="text-sm font-bold">
                      {money(item.emiAmount)}
                      <span className="text-xs font-normal text-slate-500">/mo</span>
                    </p>
                  </div>

                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#0b1525]">
                    <div
                      className="h-full rounded-full bg-emerald-400"
                      style={{ width: `${percent}%` }}
                    />
                  </div>

                  <div className="mt-1.5 flex justify-between text-[11px] text-slate-500">
                    <span>
                      {stats.paidInstallments}/{item.tenure} installments paid
                    </span>
                    <span>{stats.balanceTenure} left</span>
                  </div>
                </div>
              )
            })
          ) : (
            <div className="py-8 text-center">
              <CreditCard className="mx-auto mb-2 text-slate-600" />
              <p className="text-sm text-slate-500">No Loan added yet</p>
              <Link
                to="/emi"
                className="mt-3 inline-block text-xs font-bold text-emerald-300"
              >
                Add your first Loan
              </Link>
            </div>
          )}

          <div className="mt-5 rounded-xl bg-[#0d1728] p-3">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <CalendarClock size={15} />
              Active monthly Loan EMI total
            </div>
            <p className="mt-1 text-xl font-extrabold text-white">
              {money(summary.monthlyEmi)}
            </p>
          </div>
        </section>
      </div>

      {showAdd && (
        <TransactionForm
          onClose={() => setShowAdd(false)}
          onSave={addTransaction}
        />
      )}
    </div>
  )
}
