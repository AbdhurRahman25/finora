import { useMemo, useState } from 'react'
import { CalendarDays, TrendingDown, TrendingUp, Wallet } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useFinance } from '../context/FinanceContext'
import { getWeekStart, money, formatDate } from '../utils/finance'
import StatCard from '../components/StatCard'
export default function Weekly(){
 const {transactions}=useFinance()
 const [week,setWeek]=useState(getWeekStart(new Date().toISOString().slice(0,10)))
 const end=new Date(`${week}T00:00:00`);end.setDate(end.getDate()+6)
 const endISO=`${end.getFullYear()}-${String(end.getMonth()+1).padStart(2,'0')}-${String(end.getDate()).padStart(2,'0')}`
 const list=transactions.filter(t=>t.date>=week&&t.date<=endISO)
 const income=list.filter(t=>t.type==='income').reduce((s,t)=>s+Number(t.amount),0)
 const expense=list.filter(t=>t.type==='expense').reduce((s,t)=>s+Number(t.amount),0)
 const chart=useMemo(()=>Array.from({length:7},(_,i)=>{const d=new Date(`${week}T00:00:00`);d.setDate(d.getDate()+i);const date=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;const day=list.filter(t=>t.date===date);return {day:d.toLocaleDateString('en-IN',{weekday:'short'}),Income:day.filter(t=>t.type==='income').reduce((s,t)=>s+Number(t.amount),0),Expense:day.filter(t=>t.type==='expense').reduce((s,t)=>s+Number(t.amount),0)}}),[week,transactions])
 const shift=n=>{const d=new Date(`${week}T00:00:00`);d.setDate(d.getDate()+n*7);setWeek(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`)}
 return <div className="space-y-6"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="text-sm text-slate-400">Understand your money habits week by week</p><h2 className="mt-1 font-[Manrope] text-2xl font-extrabold">Weekly finance</h2></div><div className="flex items-center gap-2"><button className="btn-secondary" onClick={()=>shift(-1)}>←</button><div className="rounded-lg border border-[#30415b] bg-[#111c2e] px-3 py-2 text-xs font-semibold">{formatDate(week)} – {formatDate(endISO)}</div><button className="btn-secondary" onClick={()=>shift(1)}>→</button></div></div>
 <div className="grid gap-4 sm:grid-cols-3"><StatCard title="Weekly income" value={money(income)} type="income" icon={TrendingUp}/><StatCard title="Weekly expenses" value={money(expense)} type="expense" icon={TrendingDown}/><StatCard title="Weekly balance" value={money(income-expense)} type="balance" icon={Wallet}/></div>
 <section className="panel p-5 sm:p-6"><h3 className="font-[Manrope] font-bold">Daily cash flow</h3><p className="mt-1 text-xs text-slate-500">Income and expenses for each day of this week</p><div className="mt-5 h-[300px]"><ResponsiveContainer width="100%" height="100%"><BarChart data={chart} barGap={7}><CartesianGrid stroke="#26354b" strokeDasharray="3 5" vertical={false}/><XAxis dataKey="day" tick={{fill:'#91a0b6',fontSize:12}} axisLine={false} tickLine={false}/><YAxis tick={{fill:'#8190a6',fontSize:11}} axisLine={false} tickLine={false} tickFormatter={v=>v>=1000?`₹${v/1000}k`:v}/><Tooltip contentStyle={{background:'#142137',border:'1px solid #34445d',borderRadius:12}} formatter={v=>money(v)}/><Bar dataKey="Income" fill="#32c997" radius={[5,5,0,0]}/><Bar dataKey="Expense" fill="#f07891" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer></div></section>
 <section className="panel p-5"><h3 className="font-[Manrope] font-bold">This week's transactions</h3>{list.length?list.sort((a,b)=>b.date.localeCompare(a.date)).map(t=><div key={t.id} className="table-row flex items-center justify-between gap-3 py-3"><div><p className="text-sm font-semibold">{t.title}</p><p className="text-xs text-slate-500">{formatDate(t.date)} · {t.category}</p></div><p className={`text-sm font-bold ${t.type==='income'?'text-emerald-300':'text-slate-200'}`}>{t.type==='income'?'+':'−'}{money(t.amount)}</p></div>):<p className="py-8 text-center text-sm text-slate-500">No transactions for this week.</p>}</section>
 </div>
}