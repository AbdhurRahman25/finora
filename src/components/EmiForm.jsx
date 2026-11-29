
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
    note: initial?.note || '',
  }))

  const set = (key, value) =>
    setForm(current => ({ ...current, [key]: value }))

  const isEditing = Boolean(initial?.id)

  // Automatically calculate Loan Total Paid Amount
  const calculatedPaidAmount =
    Math.round(
      parseAmount(form.emiAmount) *
      Number(form.paidInstallments || 0) * 100
    ) / 100

  const submit = event => {
    event.preventDefault()

    const name = toTitleCase(form.name.trim())

    if (!name) {
      toast.error('Enter a name')
      return
    }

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
        nextDate: initial?.nextDate || form.nextDate,
      })
    }

    if (type === 'finance') {
      const totalAmount = parseAmount(form.totalAmount)
      const creditedAmount = parseAmount(form.creditedAmount)
      const payableAmount = parseAmount(form.payableAmount)
      const paidAmount = parseAmount(form.paidAmount)

      if (totalAmount <= 0 || creditedAmount <= 0 || payableAmount <= 0) {
        toast.error('Enter valid Finance amounts')
        return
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
        startDate: form.startDate,
      })
    }

    if (type === 'other') {
      const totalAmount = parseAmount(form.totalAmount)

      if (totalAmount <= 0) {
        toast.error('Enter a valid total amount')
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

            {/* AUTOMATIC TOTAL PAID AMOUNT */}
            <div className="sm:col-span-2">
              <label className="block space-y-1.5 text-sm text-slate-300">
                Total Paid Amount (₹)

                <input
                  className="field cursor-not-allowed border-emerald-400/30 bg-emerald-400/[.06] font-bold text-emerald-300"
                  value={formatAmount(calculatedPaidAmount)}
                  readOnly
                  tabIndex={-1}
                />

                <p className="text-xs text-slate-500">
                  Automatically calculated: Monthly EMI × Paid Installments
                </p>
              </label>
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

            {amountField(
              'Paid Amount (₹)',
              form.paidAmount,
              value => set('paidAmount', value),
              false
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
