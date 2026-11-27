
export const todayISO = () => {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const monthKey = (date = todayISO()) => String(date).slice(0, 7)

export const formatDate = date => {
  if (!date) return '—'
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export const money = value =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)

export const formatAmount = value => {
  if (value === '' || value === null || value === undefined) return ''
  const number = Number(String(value).replace(/,/g, ''))
  if (!Number.isFinite(number)) return ''
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
  }).format(number)
}

export const parseAmount = value => {
  const number = Number(String(value ?? '').replace(/,/g, ''))
  return Number.isFinite(number) ? number : 0
}

export const toTitleCase = value =>
  String(value ?? '').replace(/\S+/g, word =>
    word.charAt(0).toLocaleUpperCase() + word.slice(1).toLocaleLowerCase()
  )

export const addMonths = (dateString, months = 1) => {
  if (!dateString) return ''
  const [year, month, day] = dateString.split('-').map(Number)
  if (!year || !month || !day) return ''

  const targetMonthIndex = month - 1 + Number(months)
  const targetYear = year + Math.floor(targetMonthIndex / 12)
  const normalizedMonth = ((targetMonthIndex % 12) + 12) % 12
  const lastDay = new Date(targetYear, normalizedMonth + 1, 0).getDate()
  const targetDay = Math.min(day, lastDay)

  return `${targetYear}-${String(normalizedMonth + 1).padStart(2, '0')}-${String(targetDay).padStart(2, '0')}`
}

// Advances a loan's next due date to the next date that has not passed.
// It does not mark missed installments as paid.
export const getCurrentNextDate = (nextDate, today = todayISO()) => {
  if (!nextDate) return today

  let result = nextDate
  let safety = 0

  while (result < today && safety < 600) {
    result = addMonths(result, 1)
    safety += 1
  }

  return result
}

export const getEmiStats = emi => {
  const loanAmount = Number(emi?.loanAmount) || 0
  const emiAmount = Number(emi?.emiAmount) || 0
  const tenure = Math.max(0, Number(emi?.tenure) || 0)
  const paidInstallments = Math.min(
    tenure,
    Math.max(0, Number(emi?.paidInstallments) || 0)
  )
  const paidAmount = Math.max(0, Number(emi?.paidAmount) || 0)
  const totalPayable = emiAmount * tenure

  return {
    paidInstallments,
    balanceTenure: Math.max(0, tenure - paidInstallments),
    paidAmount,
    pendingAmount: Math.max(0, totalPayable - paidAmount),
    totalPayable,
    loanAmount,
    emiAmount,
  }
}

export const getWeekStart = dateString => {
  const date = new Date(`${dateString || todayISO()}T00:00:00`)
  const day = date.getDay()
  date.setDate(date.getDate() - day)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const dayOfMonth = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${dayOfMonth}`
}
