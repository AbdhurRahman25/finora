import { ArrowDownRight, ArrowUpRight, Wallet } from 'lucide-react'
export default function StatCard({ title, value, hint, type='neutral', icon:Icon=Wallet }) {
  const colors = { income:'text-emerald-400 bg-emerald-400/10', expense:'text-rose-400 bg-rose-400/10', balance:'text-cyan-300 bg-cyan-300/10', neutral:'text-violet-300 bg-violet-300/10' }
  const IconComponent = Icon
  return <div className="panel stat-glow p-5">
    <div className="flex items-start justify-between">
      <div><p className="text-sm font-medium text-slate-400">{title}</p><p className="mt-3 font-[Manrope] text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{value}</p></div>
      <div className={`rounded-xl p-3 ${colors[type]}`}><IconComponent size={21}/></div>
    </div>
    {hint && <p className="mt-4 flex items-center gap-1 text-xs text-slate-500">{type==='income'?<ArrowUpRight size={14}/>:type==='expense'?<ArrowDownRight size={14}/>:null}{hint}</p>}
  </div>
}