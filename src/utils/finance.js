export const money = (value) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0
}).format(Number(value) || 0)

export const todayISO = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
}
export const monthKey = (date) => String(date || '').slice(0, 7)
export const formatDate = (date) => date ? new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' }) : '—'
export const addMonths = (date, months) => {
  const d = new Date(`${date}T00:00:00`)
  const day = d.getDate()
  d.setMonth(d.getMonth() + months)
  if (d.getDate() < day) d.setDate(0)
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
}
export const getEmiStats = (emi) => {
  const paidInstallments = Math.min(Number(emi.paidInstallments || 0), Number(emi.tenure || 0))
  const balanceTenure = Math.max(0, Number(emi.tenure || 0) - paidInstallments)
  const paidAmount = Number(emi.paidAmount || 0)
  const totalPayable = Number(emi.emiAmount || 0) * Number(emi.tenure || 0)
  return { paidInstallments, balanceTenure, paidAmount, pendingAmount: Math.max(0, totalPayable - paidAmount), totalPayable }
}
export const getWeekStart = (date) => {
  const d = new Date(`${date}T00:00:00`)
  const day = (d.getDay() + 6) % 7
  d.setDate(d.getDate() - day)
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
}
