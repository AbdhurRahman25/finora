
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  Activity,
  BarChart3,
  CalendarDays,
  ChevronRight,
  CircleHelp,
  CreditCard,
  LayoutDashboard,
  Menu,
  Settings,
  Wallet,
  X
} from 'lucide-react'
import { useState } from 'react'

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', icon: Wallet },
  { to: '/emi', label: 'EMI Manager', icon: CreditCard },
  { to: '/weekly', label: 'Weekly Finance', icon: CalendarDays },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
]

const titles = {
  '/': 'Overview',
  '/transactions': 'Transactions',
  '/emi': 'EMI Management',
  '/weekly': 'Weekly Finance',
  '/reports': 'Financial Reports',
  '/settings': 'Settings'
}

export default function Layout() {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  return (
    <div className="min-h-screen bg-[#0b1120] text-slate-100">

      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Desktop Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[258px] flex-col border-r border-[#243249] bg-[#0e1829] px-4 py-6 transition-transform md:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-9 flex items-center justify-between px-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400 text-[#062019]">
              <Activity size={23} />
            </div>
            <div>
              <p className="font-[Manrope] text-lg font-extrabold tracking-tight">
                finora<span className="text-emerald-400">.</span>
              </p>
              <p className="text-[10px] font-bold uppercase tracking-[.2em] text-slate-500">
                Personal finance
              </p>
            </div>
          </div>

          <button
            className="text-slate-400 md:hidden"
            onClick={() => setOpen(false)}
          >
            <X />
          </button>
        </div>

        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-600">
          Workspace
        </p>

        <nav className="space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              end={to === '/'}
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={18} />
              <span>{label}</span>
              {location.pathname === to && (
                <ChevronRight className="ml-auto" size={15} />
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto rounded-2xl border border-emerald-400/15 bg-emerald-400/[.06] p-4">
          <div className="mb-2 flex items-center gap-2 text-emerald-300">
            <CircleHelp size={17} />
            <span className="text-sm font-bold">Stay in control</span>
          </div>
          <p className="text-xs leading-5 text-slate-400">
            Track every rupee. Build better money habits, one day at a time.
          </p>
        </div>

        <p className="mt-5 px-2 text-[10px] text-slate-600">
          FINORA · LOCAL MODE
        </p>
      </aside>

      <div className="md:pl-[258px]">

        {/* Header */}
        <header className="sticky top-0 z-40 flex h-[72px] items-center justify-between border-b border-[#243249] bg-[#0b1120]/95 px-4 backdrop-blur-xl sm:px-7">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setOpen(true)}
              className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 md:hidden"
            >
              <Menu size={20} />
            </button>

            <div>
              <p className="text-xs text-slate-500">
                Personal finance /{' '}
                <span className="text-slate-300">
                  {titles[location.pathname] || 'Overview'}
                </span>
              </p>
              <h1 className="font-[Manrope] text-lg font-bold text-white">
                {titles[location.pathname] || 'Overview'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 sm:inline-flex">
              ● Local data saved
            </span>

            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#35455d] bg-[#1b2940] text-sm font-bold text-emerald-300">
              Y
            </div>
          </div>
        </header>

        {/* Mobile Navigation - Moved to Top */}
        <nav className="sticky top-[72px] z-30 grid grid-cols-5 border-b border-[#26354b] bg-[#0e1829]/95 px-1 py-2 backdrop-blur-xl md:hidden">
          {links.slice(0, 5).map(({ to, label, icon: Icon }) => (
            <NavLink
              end={to === '/'}
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 rounded-lg py-2 text-[10px] font-semibold transition-colors ${
                  isActive
                    ? 'text-emerald-300'
                    : 'text-slate-500'
                }`
              }
            >
              <Icon size={20} />
              <span>
                {label === 'Transactions'
                  ? 'Activity'
                  : label === 'EMI Manager'
                  ? 'EMI'
                  : label === 'Weekly Finance'
                  ? 'Weekly'
                  : label === 'Dashboard'
                  ? 'Home'
                  : 'Reports'}
              </span>
            </NavLink>
          ))}
        </nav>

        {/* Page Content */}
        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-7 lg:px-9">
          <Outlet />
        </main>

      </div>
    </div>
  )
}
