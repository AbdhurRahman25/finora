import { useState } from 'react'
import toast from 'react-hot-toast'
import { todayISO } from '../utils/finance'
import Modal from './Modal'
export default function EmiPaymentForm({ emi, onClose, onSave }) {
  const [amount,setAmount]=useState(String(emi.emiAmount))
  const [date,setDate]=useState(todayISO())
  const [note,setNote]=useState('')
  const submit=e=>{e.preventDefault();if(Number(amount)<=0)return toast.error('Enter a valid payment amount');onSave({amount:Number(amount),date,note});toast.success('EMI payment recorded');onClose()}
  return <Modal title={`Record payment · ${emi.name}`} onClose={onClose}>
    <form onSubmit={submit} className="space-y-4">
      <label className="block space-y-1.5 text-sm text-slate-300">Payment amount (₹)<input className="field" type="number" min="1" value={amount} onChange={e=>setAmount(e.target.value)}/></label>
      <label className="block space-y-1.5 text-sm text-slate-300">Payment date<input className="field" type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
      <label className="block space-y-1.5 text-sm text-slate-300">Note<input className="field" value={note} onChange={e=>setNote(e.target.value)} placeholder="Optional"/></label>
      <p className="text-xs leading-5 text-slate-500">This creates an expense transaction and updates the EMI paid amount and installment count.</p>
      <div className="flex justify-end gap-2"><button type="button" className="btn-secondary" onClick={onClose}>Cancel</button><button className="btn-primary">Save payment</button></div>
    </form>
  </Modal>
}