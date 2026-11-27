import { useState } from 'react'
import toast from 'react-hot-toast'
import { todayISO } from '../utils/finance'
import Modal from './Modal'
export default function EmiForm({ onClose, onSave, initial }) {
  const [form,setForm] = useState(initial || { name:'', lender:'', loanAmount:'', emiAmount:'', startDate:todayISO(), tenure:'12', paidInstallments:'0', paidAmount:'0', nextDate:todayISO(), note:'' })
  const set=(k,v)=>setForm(f=>({...f,[k]:v}))
  const submit=e=>{
    e.preventDefault()
    if(!form.name.trim() || Number(form.emiAmount)<=0 || Number(form.tenure)<=0 || Number(form.loanAmount)<=0) return toast.error('Please enter valid EMI details')
    onSave({ ...form, loanAmount:Number(form.loanAmount), emiAmount:Number(form.emiAmount), tenure:Number(form.tenure), paidInstallments:Number(form.paidInstallments), paidAmount:Number(form.paidAmount) })
    toast.success(initial?'EMI updated':'EMI added')
    onClose()
  }
  return <Modal title={initial?'Edit EMI':'Add new EMI'} onClose={onClose} wide>
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <label className="space-y-1.5 text-sm text-slate-300">Loan name<input className="field" placeholder="Bike loan" value={form.name} onChange={e=>set('name',e.target.value)}/></label>
      <label className="space-y-1.5 text-sm text-slate-300">Bank / lender<input className="field" placeholder="Bank or finance company" value={form.lender} onChange={e=>set('lender',e.target.value)}/></label>
      <label className="space-y-1.5 text-sm text-slate-300">Original loan amount (₹)<input className="field" type="number" min="1" value={form.loanAmount} onChange={e=>set('loanAmount',e.target.value)}/></label>
      <label className="space-y-1.5 text-sm text-slate-300">Monthly EMI (₹)<input className="field" type="number" min="1" value={form.emiAmount} onChange={e=>set('emiAmount',e.target.value)}/></label>
      <label className="space-y-1.5 text-sm text-slate-300">EMI start date<input className="field" type="date" value={form.startDate} onChange={e=>set('startDate',e.target.value)}/></label>
      <label className="space-y-1.5 text-sm text-slate-300">Next payment date<input className="field" type="date" value={form.nextDate} onChange={e=>set('nextDate',e.target.value)}/></label>
      <label className="space-y-1.5 text-sm text-slate-300">Total tenure (months)<input className="field" type="number" min="1" value={form.tenure} onChange={e=>set('tenure',e.target.value)}/></label>
      <label className="space-y-1.5 text-sm text-slate-300">Paid installments<input className="field" type="number" min="0" max={form.tenure} value={form.paidInstallments} onChange={e=>set('paidInstallments',e.target.value)}/></label>
      <label className="space-y-1.5 text-sm text-slate-300">Total paid amount (₹)<input className="field" type="number" min="0" value={form.paidAmount} onChange={e=>set('paidAmount',e.target.value)}/></label>
      <label className="space-y-1.5 text-sm text-slate-300 sm:col-span-2">Note<input className="field" value={form.note} onChange={e=>set('note',e.target.value)} placeholder="Optional details"/></label>
      <div className="flex justify-end gap-2 sm:col-span-2"><button type="button" className="btn-secondary" onClick={onClose}>Cancel</button><button className="btn-primary">Save EMI</button></div>
    </form>
  </Modal>
}