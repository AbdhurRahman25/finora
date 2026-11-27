
import { useState } from 'react'
import toast from 'react-hot-toast'
import {
  todayISO,
  formatAmount,
  parseAmount,
  toTitleCase,
} from '../utils/finance'
import Modal from './Modal'

export default function EmiPaymentForm({ emi, onClose, onSave }) {
  const defaultAmount = emi.emiAmount || emi.payableAmount || ''

  const [amount, setAmount] = useState(String(defaultAmount))
  const [date, setDate] = useState(todayISO())
  const [note, setNote] = useState('')

  const submit = event => {
    event.preventDefault()

    const paymentAmount = parseAmount(amount)

    if (paymentAmount <= 0) {
      toast.error('Enter a valid payment amount')
      return
    }

    onSave({
      amount: paymentAmount,
      date,
      note: toTitleCase(note.trim()),
    })

    toast.success('Payment recorded')
    onClose()
  }

  return (
    <Modal title={`Record payment · ${emi.name}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <label className="block space-y-1.5 text-sm text-slate-300">
          Payment Amount (₹)
          <input
            className="field"
            inputMode="decimal"
            value={formatAmount(amount)}
            onChange={event =>
              setAmount(event.target.value.replace(/[^\d.]/g, ''))
            }
            placeholder="0"
            required
          />
        </label>

        <label className="block space-y-1.5 text-sm text-slate-300">
          Payment Date
          <input
            className="field"
            type="date"
            value={date}
            onChange={event => setDate(event.target.value)}
            required
          />
        </label>

        <label className="block space-y-1.5 text-sm text-slate-300">
          Note (optional)
          <input
            className="field"
            value={note}
            onChange={event => setNote(event.target.value)}
            placeholder="Optional"
          />
        </label>

        <p className="text-xs leading-5 text-slate-500">
          This creates an expense transaction and updates the paid amount.
          For Loan records, it also updates the installment count and next due date.
        </p>

        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary">Save Payment</button>
        </div>
      </form>
    </Modal>
  )
}
