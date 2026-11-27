
import { useState } from 'react'
import toast from 'react-hot-toast'
import { todayISO, formatAmount, parseAmount, toTitleCase } from '../utils/finance'
import Modal from './Modal'

const expenseCategories = [
  'Food',
  'Transport',
  'Shopping',
  'Bills',
  'Health',
  'EMI',
  'Rent',
  'Entertainment',
  'Other expense',
]

const incomeCategories = ['Salary', 'EMI', 'Other']

export default function TransactionForm({ onClose, onSave, initial }) {
  const [form, setForm] = useState(() => ({
    type: initial?.type || 'expense',
    title: initial?.title || '',
    category: initial?.category || 'Food',
    amount: initial?.amount ?? '',
    totalAmount: initial?.totalAmount ?? '',
    creditedAmount: initial?.creditedAmount ?? '',
    date: initial?.date || todayISO(),
    note: initial?.note || '',
  }))

  const set = (key, value) =>
    setForm(current => ({ ...current, [key]: value }))

  const changeType = type => {
    setForm(current => ({
      ...current,
      type,
      category: type === 'income' ? 'Salary' : 'Food',
      title: '',
      amount: '',
      totalAmount: '',
      creditedAmount: '',
    }))
  }

  const changeCategory = category => {
    setForm(current => ({
      ...current,
      category,
      title: category === 'Salary' ? 'Salary' : '',
      amount: '',
      totalAmount: '',
      creditedAmount: '',
    }))
  }

  const isIncomeEmi = form.type === 'income' && form.category === 'EMI'

  const submit = event => {
    event.preventDefault()

    if (!form.date) {
      toast.error('Select a date')
      return
    }

    if (isIncomeEmi) {
      const totalAmount = parseAmount(form.totalAmount)
      const creditedAmount = parseAmount(form.creditedAmount)

      if (totalAmount <= 0 || creditedAmount <= 0) {
        toast.error('Enter valid total and credited amounts')
        return
      }

      if (creditedAmount > totalAmount) {
        toast.error('Credited amount cannot exceed total amount')
        return
      }

      onSave({
        ...form,
        title: toTitleCase(form.title.trim() || 'EMI Credit'),
        amount: creditedAmount,
        totalAmount,
        creditedAmount,
      })
    } else {
      const amount = parseAmount(form.amount)
      const title = toTitleCase(form.title.trim())

      if (!title || amount <= 0) {
        toast.error('Enter a title and valid amount')
        return
      }

      onSave({
        ...form,
        title,
        amount,
      })
    }

    toast.success(initial ? 'Transaction updated' : 'Transaction added')
    onClose()
  }

  const categories = form.type === 'income' ? incomeCategories : expenseCategories

  return (
    <Modal title={initial ? 'Edit transaction' : 'Add transaction'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#0b1525] p-1">
          {['income', 'expense'].map(type => (
            <button
              type="button"
              key={type}
              onClick={() => changeType(type)}
              className={`rounded-lg py-2 text-sm font-bold capitalize ${
                form.type === type
                  ? type === 'income'
                    ? 'bg-emerald-500 text-[#061a16]'
                    : 'bg-rose-500 text-white'
                  : 'text-slate-400'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        <label className="block space-y-1.5 text-sm text-slate-300">
          Category
          <select
            className="field"
            value={form.category}
            onChange={event => changeCategory(event.target.value)}
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>

        {isIncomeEmi ? (
          <>
            <label className="block space-y-1.5 text-sm text-slate-300">
              Title (optional)
              <input
                className="field"
                value={form.title}
                onChange={event => set('title', event.target.value)}
                placeholder="e.g. EMI received"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1.5 text-sm text-slate-300">
                Total Amount (₹)
                <input
                  className="field"
                  inputMode="decimal"
                  value={formatAmount(form.totalAmount)}
                  onChange={event => set('totalAmount', event.target.value.replace(/[^\d.]/g, ''))}
                  placeholder="0"
                />
              </label>

              <label className="block space-y-1.5 text-sm text-slate-300">
                Credited Amount (₹)
                <input
                  className="field"
                  inputMode="decimal"
                  value={formatAmount(form.creditedAmount)}
                  onChange={event => set('creditedAmount', event.target.value.replace(/[^\d.]/g, ''))}
                  placeholder="0"
                />
              </label>
            </div>
          </>
        ) : (
          <>
            <label className="block space-y-1.5 text-sm text-slate-300">
              Title
              <input
                className="field"
                placeholder={form.category === 'Salary' ? 'e.g. Monthly salary' : 'Enter title'}
                value={form.title}
                onChange={event => set('title', event.target.value)}
              />
            </label>

            <label className="block space-y-1.5 text-sm text-slate-300">
              Amount (₹)
              <input
                className="field"
                inputMode="decimal"
                value={formatAmount(form.amount)}
                onChange={event => set('amount', event.target.value.replace(/[^\d.]/g, ''))}
                placeholder="0"
              />
            </label>
          </>
        )}

        <label className="block space-y-1.5 text-sm text-slate-300">
          Date
          <input
            className="field"
            type="date"
            value={form.date}
            onChange={event => set('date', event.target.value)}
          />
        </label>

        <label className="block space-y-1.5 text-sm text-slate-300">
          Note (optional)
          <textarea
            className="field min-h-20 resize-y"
            value={form.note}
            onChange={event => set('note', event.target.value)}
            placeholder="Add a note..."
          />
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary">
            Save transaction
          </button>
        </div>
      </form>
    </Modal>
  )
}
