import { useState } from 'react'
import toast from 'react-hot-toast'
import { todayISO } from '../utils/finance'
import Modal from './Modal'
const categories = ['Salary','Freelance','Business','Investment','Other income','Food','Transport','Shopping','Bills','Health','EMI','Rent','Entertainment','Other expense']
export default function TransactionForm({ onClose, onSave, initial }) {
  const [form,setForm] = useState(initial || { type:'expense', title:'', category:'Food', amount:'', date:todayISO(), note:'' })
  const set = (key,value) => setForm(f => ({ ...f, [key]:value }))
  const submit = e => {
    e.preventDefault()
    if (!form.title.trim() || Number(form.amount) <= 0 || !form.date) return toast.error('Enter a title, valid amount and date')
    onSave({ ...form, amount:Number(form.amount) })
    toast.success(initial ? 'Transaction updated' : 'Transaction added')
    onClose()
  }
  return <Modal title={initial?'Edit transaction':'Add transaction'} onClose={onClose}>
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#0b1525] p-1">
        {['income','expense'].map(t=><button type="button" key={t} onClick={()=>{set('type',t);set('category',t==='income'?'Salary':'Food')}} className={`rounded-lg py-2 text-sm font-bold capitalize ${form.type===t?(t==='income'?'bg-emerald-500 text-[#061a16]':'bg-rose-500 text-white'):'text-slate-400'}`}>{t}</button>)}
      </div>
      <label className="block space-y-1.5 text-sm text-slate-300">Title<input className="field" placeholder="e.g. Monthly salary" value={form.title} onChange={e=>set('title',e.target.value)} /></label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block space-y-1.5 text-sm text-slate-300">Amount (₹)<input className="field" type="number" min="1" value={form.amount} onChange={e=>set('amount',e.target.value)} placeholder="0"/></label>
        <label className="block space-y-1.5 text-sm text-slate-300">Date<input className="field" type="date" value={form.date} onChange={e=>set('date',e.target.value)}/></label>
      </div>
      <label className="block space-y-1.5 text-sm text-slate-300">Category<select className="field" value={form.category} onChange={e=>set('category',e.target.value)}>{categories.filter(c=>form.type==='income'?['Salary','Freelance','Business','Investment','Other income'].includes(c):!['Salary','Freelance','Business','Investment','Other income'].includes(c)).map(c=><option key={c}>{c}</option>)}</select></label>
      <label className="block space-y-1.5 text-sm text-slate-300">Note (optional)<textarea className="field min-h-20 resize-y" value={form.note} onChange={e=>set('note',e.target.value)} placeholder="Add a note..."/></label>
      <div className="flex justify-end gap-2 pt-2"><button type="button" className="btn-secondary" onClick={onClose}>Cancel</button><button className="btn-primary">Save transaction</button></div>
    </form>
  </Modal>
}