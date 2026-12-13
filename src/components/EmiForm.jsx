
import { useState } from 'react'
import toast from 'react-hot-toast'
import {
  todayISO,
  formatAmount,
  parseAmount,
  toTitleCase,
} from '../utils/finance'
import Modal from './Modal'

const amountField = (label, value, onChange, required = true) => (
  <label className="block space-y-1.5 text-sm text-slate-300">
    {label}
    <input
      className="field"
      inputMode="decimal"
      value={formatAmount(value)}
      onChange={event =>
        onChange(event.target.value.replace(/[^\d.]/g, ''))
      }
      placeholder="0"
      required={required}
    />
  </label>
)

const summaryCard = (label, value, type, description) => {
  const styles = {
    paid: {
      wrapper:
        'border-emerald-400/20 from-emerald-400/[.13] to-teal-400/[.04] hover:border-emerald-400/40 hover:shadow-emerald-500/10',
      label: 'text-emerald-300',
      amount: 'text-emerald-300',
      icon: '✓',
      iconBg: 'bg-emerald-400/15 text-emerald-300',
    },
    balance: {
      wrapper:
        'border-rose-400/20 from-rose-400/[.13] to-orange-400/[.04] hover:border-rose-400/40 hover:shadow-rose-500/10',
      label: 'text-rose-300',
      amount: 'text-rose-300',
      icon: '₹',
      iconBg: 'bg-rose-400/15 text-rose-300',
    },
  }

  const style = styles[type]

  return (
    <div
      className={`
        group rounded-2xl border bg-gradient-to-br p-4
        shadow-lg transition-all duration-300
        hover:-translate-y-1 hover:shadow-xl
        ${style.wrapper}
      `}
    >
      <div className="flex items-center justify-between gap-2">
        <p className={`text-xs font-semibold sm:text-sm ${style.label}`}>
          {label}
        </p>

        <span
          className={`flex h-8 w-8 items-center justify-center rounded-xl text-sm font-bold ${style.iconBg}`}
        >
          {style.icon}
        </span>
      </div>

      <p className={`mt-3 break-words text-xl font-extrabold sm:text-2xl ${style.amount}`}>
        ₹{formatAmount(value)}
      </p>

      <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
        {description}
      </p>
    </div>
  )
}

export default function EmiForm({ onClose, onSave, initial }) {
  const [type, setType] = useState(initial?.type || 'loan')

  const [form, setForm] = useState(() => ({
    name: initial?.name || '',
    lender: initial?.lender || '',
    loanAmount: initial?.loanAmount ?? '',
    emiAmount: initial?.emiAmount ?? '',
    startDate: initial?.startDate || todayISO(),
    tenure: initial?.tenure ?? '12',
    paidInstallments: initial?.paidInstallments ?? '0',
    paidAmount: initial?.paidAmount ?? '0',
    nextDate: initial?.nextDate || todayISO(),
    frequency: initial?.frequency || 'Daily',
    totalAmount: initial?.totalAmount ?? '',
    creditedAmount: initial?.creditedAmount ?? '',
    payableAmount: initial?.payableAmount ?? '',
    totalDue: initial?.totalDue ?? '',
    note: initial?.note || '',
  }))

  const set = (key, value) => {
    setForm(current => ({ ...current, [key]: value }))
  }

  const isEditing = Boolean(initial?.id)

  // LOAN CALCULATIONS
  const calculatedPaidAmount =
    Math.round(
      parseAmount(form.emiAmount) *
      Number(form.paidInstallments || 0) *
      100
    ) / 100

  const loanBalanceAmount = Math.max(
    0,
    Math.round(
      (
        parseAmount(form.emiAmount) *
        Number(form.tenure || 0) -
        calculatedPaidAmount
      ) * 100
    ) / 100
  )

  // FINANCE: COMPLETED 15-DAY DUES
  const financeDueCount = (() => {
    if (
      !form.startDate ||
      !form.nextDate ||
      form.nextDate <= form.startDate
    ) {
      return 0
    }

    const [startYear, startMonth, startDay] =
      form.startDate.split('-').map(Number)

    const [nextYear, nextMonth, nextDay] =
      form.nextDate.split('-').map(Number)

    const start = Date.UTC(startYear, startMonth - 1, startDay)
    const next = Date.UTC(nextYear, nextMonth - 1, nextDay)

    const differenceInDays = Math.round(
      (next - start) / (1000 * 60 * 60 * 24)
    )

    return Math.ceil(differenceInDays / 15)
  })()

  const financeCalculatedPaidAmount =
    Math.round(
      parseAmount(form.payableAmount) *
      financeDueCount *
      100
    ) / 100

  const financeBalanceAmount = Math.max(
    0,
    Math.round(
      (
        parseAmount(form.payableAmount) *
        Number(form.totalDue || 0) -
        financeCalculatedPaidAmount
      ) * 100
    ) / 100
  )

  // DAILY / WEEKLY FINANCE
  const regularFinanceBalanceAmount = Math.max(
    0,
    Math.round(
      (
        parseAmount(form.payableAmount) -
        parseAmount(form.paidAmount)
      ) * 100
    ) / 100
  )

  const submit = event => {
    event.preventDefault()

    const name = toTitleCase(form.name.trim())

    if (!name) {
      toast.error('Enter a name')
      return
    }

    // LOAN
    if (type === 'loan') {
      const loanAmount = parseAmount(form.loanAmount)
      const emiAmount = parseAmount(form.emiAmount)
      const tenure = Number(form.tenure)
      const paidInstallments = Number(form.paidInstallments)
      const paidAmount = calculatedPaidAmount

      if (
        loanAmount <= 0 ||
        emiAmount <= 0 ||
        tenure <= 0 ||
        !Number.isInteger(paidInstallments) ||
        paidInstallments < 0 ||
        paidInstallments > tenure
      ) {
        toast.error('Please enter valid Loan details')
        return
      }

      onSave({
        ...form,
        type: 'loan',
        name,
        lender: toTitleCase(form.lender.trim()),
        loanAmount,
        emiAmount,
        tenure,
        paidInstallments,
        paidAmount,
        balanceAmount: loanBalanceAmount,
        nextDate: initial?.nextDate || form.nextDate,
      })
    }

    // FINANCE
    if (type === 'finance') {
      const totalAmount = parseAmount(form.totalAmount)
      const creditedAmount = parseAmount(form.creditedAmount)
      const payableAmount = parseAmount(form.payableAmount)

      const paidAmount =
        form.frequency === '15 Days'
          ? financeCalculatedPaidAmount
          : parseAmount(form.paidAmount)

      const totalDue =
        form.frequency === '15 Days'
          ? Number(form.totalDue)
          : Number(form.totalDue || 0)

      const balanceAmount =
        form.frequency === '15 Days'
          ? financeBalanceAmount
          : regularFinanceBalanceAmount

      if (
        totalAmount <= 0 ||
        creditedAmount <= 0 ||
        payableAmount <= 0
      ) {
        toast.error('Enter valid Finance amounts')
        return
      }

      if (!form.startDate) {
        toast.error('Select Finance Start Date')
        return
      }

      if (form.frequency === '15 Days') {
        if (!form.nextDate || form.nextDate <= form.startDate) {
          toast.error('Next Due Date must be after Start Date')
          return
        }

        if (
          !Number.isInteger(totalDue) ||
          totalDue <= 0
        ) {
          toast.error('Enter a valid Total Due')
          return
        }
      }

      onSave({
        ...form,
        type: 'finance',
        name,
        frequency: form.frequency,
        totalAmount,
        creditedAmount,
        payableAmount,
        paidAmount,
        totalDue,
        balanceAmount,
        startDate: form.startDate,
        nextDate:
          form.frequency === '15 Days'
            ? form.nextDate
            : '',
      })
    }

    // OTHER
    if (type === 'other') {
      const totalAmount = parseAmount(form.totalAmount)

      if (totalAmount <= 0) {
        toast.error('Enter a valid total amount')
        return
      }

      if (!form.startDate) {
        toast.error('Select Start Date')
        return
      }

      onSave({
        ...form,
        type: 'other',
        name,
        totalAmount,
        startDate: form.startDate,
        note: form.note,
      })
    }

    toast.success(isEditing ? 'EMI updated' : 'EMI added')
    onClose()
  }

  const headerActions = (
    <>
      <button
        type="button"
        className="btn-secondary px-3 py-2 text-xs"
        onClick={onClose}
      >
        Cancel
      </button>

      <button
        type="submit"
        form="emi-entry-form"
        className="btn-primary px-3 py-2 text-xs"
      >
        {isEditing ? 'Save Changes' : 'Add EMI'}
      </button>
    </>
  )

  return (
    <Modal
      title={isEditing ? 'Edit EMI' : 'Add new EMI'}
      onClose={onClose}
      wide
      headerActions={headerActions}
    >
      <form
        id="emi-entry-form"
        onSubmit={submit}
        className="grid gap-4 sm:grid-cols-2"
      >
        {/* EMI CATEGORY */}
        <label className="block space-y-1.5 text-sm text-slate-300 sm:col-span-2">
          EMI Category

          <select
            className="field"
            value={type}
            disabled={isEditing}
            onChange={event => setType(event.target.value)}
          >
            <option value="loan">Loan</option>
            <option value="finance">Finance</option>
            <option value="other">Other</option>
          </select>

          {isEditing && (
            <p className="text-xs text-slate-500">
              Category cannot be changed after creating this record.
            </p>
          )}
        </label>

        {/* LOAN */}
        {type === 'loan' && (
          <>
            <label className="block space-y-1.5 text-sm text-slate-300">
              Loan Name
              <input
                className="field"
                placeholder="e.g. Bike Loan"
                value={form.name}
                onChange={event => set('name', event.target.value)}
                required
              />
            </label>

            <label className="block space-y-1.5 text-sm text-slate-300">
              Bank / Lender
              <input
                className="field"
                placeholder="Bank or finance company"
                value={form.lender}
                onChange={event => set('lender', event.target.value)}
              />
            </label>

            {amountField(
              'Original Loan Amount (₹)',
              form.loanAmount,
              value => set('loanAmount', value)
            )}

            {amountField(
              'Monthly EMI (₹)',
              form.emiAmount,
              value => set('emiAmount', value)
            )}

            <label className="block space-y-1.5 text-sm text-slate-300">
              EMI Start Date
              <input
                className="field"
                type="date"
                value={form.startDate}
                onChange={event => set('startDate', event.target.value)}
                required
              />
            </label>

            <label className="block space-y-1.5 text-sm text-slate-300">
              Next Payment Date
              <input
                className="field"
                type="date"
                value={form.nextDate}
                disabled={isEditing}
                onChange={event => set('nextDate', event.target.value)}
                required
              />
              <p className="text-xs text-slate-500">
                {isEditing
                  ? 'This date is automatically maintained.'
                  : 'Choose the first upcoming payment date.'}
              </p>
            </label>

            <label className="block space-y-1.5 text-sm text-slate-300">
              Total Tenure (Months)
              <input
                className="field"
                type="number"
                min="1"
                value={form.tenure}
                onChange={event => set('tenure', event.target.value)}
                required
              />
            </label>

            <label className="block space-y-1.5 text-sm text-slate-300">
              Paid Installments
              <input
                className="field"
                type="number"
                min="0"
                max={form.tenure}
                value={form.paidInstallments}
                onChange={event =>
                  set('paidInstallments', event.target.value)
                }
              />
            </label>

            {/* LOAN SUMMARY CARDS */}
            <div className="grid grid-cols-1 gap-3 sm:col-span-2 sm:grid-cols-2">
              {summaryCard(
                'Total Paid Amount',
                calculatedPaidAmount,
                'paid',
                'Monthly EMI × Paid Installments'
              )}

              {summaryCard(
                'Balance Amount',
                loanBalanceAmount,
                'balance',
                'Remaining scheduled EMI amount'
              )}
            </div>
          </>
        )}

        {/* FINANCE */}
        {type === 'finance' && (
          <>
            <label className="block space-y-1.5 text-sm text-slate-300">
              Finance Name
              <input
                className="field"
                placeholder="e.g. Weekly Finance"
                value={form.name}
                onChange={event => set('name', event.target.value)}
                required
              />
            </label>

            <label className="block space-y-1.5 text-sm text-slate-300">
              Payment Type
              <select
                className="field"
                value={form.frequency}
                onChange={event => set('frequency', event.target.value)}
              >
                <option value="Daily">Daily</option>
                <option value="Weekly">Weekly</option>
                <option value="15 Days">15 Days</option>
              </select>
            </label>

            {amountField(
              'Total Amount (₹)',
              form.totalAmount,
              value => set('totalAmount', value)
            )}

            {amountField(
              'Credited Amount (₹)',
              form.creditedAmount,
              value => set('creditedAmount', value)
            )}

            {amountField(
              'Payable Amount (₹)',
              form.payableAmount,
              value => set('payableAmount', value)
            )}

            {form.frequency === '15 Days' ? (
              <>
                <label className="block space-y-1.5 text-sm text-slate-300">
                  Total Due
                  <input
                    className="field"
                    type="number"
                    min="1"
                    step="1"
                    value={form.totalDue}
                    onChange={event => set('totalDue', event.target.value)}
                    placeholder="Enter total number of dues"
                    required
                  />
                </label>

                {/* 15 DAYS SUMMARY CARDS */}
                <div className="grid grid-cols-1 gap-3 sm:col-span-2 sm:grid-cols-2">
                  {summaryCard(
                    'Total Paid Amount',
                    financeCalculatedPaidAmount,
                    'paid',
                    'Payable Amount × completed 15-day dues'
                  )}

                  {summaryCard(
                    'Balance Amount',
                    financeBalanceAmount,
                    'balance',
                    '(Payable Amount × Total Due) − Total Paid'
                  )}
                </div>
              </>
            ) : (
              <>
                {amountField(
                  'Total Paid Amount (₹)',
                  form.paidAmount,
                  value => set('paidAmount', value),
                  false
                )}

                <div className="flex flex-col justify-end">
                  {summaryCard(
                    'Balance Amount',
                    regularFinanceBalanceAmount,
                    'balance',
                    'Payable Amount − Total Paid Amount'
                  )}
                </div>
              </>
            )}

            <label className="block space-y-1.5 text-sm text-slate-300">
              Start Date
              <input
                className="field"
                type="date"
                value={form.startDate}
                onChange={event => set('startDate', event.target.value)}
                required
              />
            </label>

            {form.frequency === '15 Days' && (
              <label className="block space-y-1.5 text-sm text-slate-300">
                Next Due Date
                <input
                  className="field"
                  type="date"
                  value={form.nextDate}
                  min={form.startDate}
                  onChange={event => set('nextDate', event.target.value)}
                  required
                />
                <p className="text-xs text-slate-500">
                  Select the upcoming due date. This date is excluded
                  from the Total Paid Amount calculation.
                </p>
              </label>
            )}
          </>
        )}

        {/* OTHER */}
        {type === 'other' && (
          <>
            <label className="block space-y-1.5 text-sm text-slate-300 sm:col-span-2">
              Name
              <input
                className="field"
                placeholder="Enter name"
                value={form.name}
                onChange={event => set('name', event.target.value)}
                required
              />
            </label>

            <div className="sm:col-span-2">
              {amountField(
                'Total Amount (₹)',
                form.totalAmount,
                value => set('totalAmount', value)
              )}
            </div>

            <label className="block space-y-1.5 text-sm text-slate-300">
              Start Date
              <input
                className="field"
                type="date"
                value={form.startDate}
                onChange={event => set('startDate', event.target.value)}
                required
              />
            </label>

            <label className="block space-y-1.5 text-sm text-slate-300">
              Note
              <input
                className="field"
                value={form.note}
                onChange={event => set('note', event.target.value)}
                placeholder="Optional details"
              />
            </label>
          </>
        )}
      </form>
    </Modal>
  )
}
