
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  Activity,
  BarChart3,
  ChevronRight,
  CircleHelp,
  CreditCard,
  LayoutDashboard,
  Menu,
  Settings,
  Wallet,
  X,
  Pencil,
} from 'lucide-react'
import { useState } from 'react'
import ProfileSetup, { getProfile } from './ProfileSetup'

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', icon: Wallet },
  { to: '/emi', label: 'EMI Manager', icon: CreditCard },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
]

const titles = {
  '/': 'Overview',
  '/transactions': 'Transactions',
  '/emi': 'EMI Management',
  '/reports': 'Financial Reports',
  '/settings': 'Settings',
}

export default function Layout() {
  const [open, setOpen] = useState(false)
  const [profile, setProfile] = useState(getProfile)
  const [profileMenu, setProfileMenu] = useState(false)
  const [editProfile, setEditProfile] = useState(false)

  const location = useLocation()

  const handleProfileSave = updatedProfile => {
    setProfile(updatedProfile)
    setEditProfile(false)
  }

  const initial =
    profile?.name?.trim()?.charAt(0)?.toUpperCase() || '?'

  return (
    <div className="min-h-screen bg-[#0b1120] text-slate-100">

      {/* Mobile Sidebar Overlay */}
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

      {/* Main Content */}
      <div className="md:pl-[258px]">

        {/* Mobile Top Navigation */}
        <nav className="sticky top-[72px] z-30 grid grid-cols-5 border-b border-[#26354b] bg-[#0e1829]/95 px-1 py-2 backdrop-blur-xl md:hidden">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              end={to === '/'}
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 rounded-lg py-1.5 text-[10px] font-semibold ${
                  isActive ? 'text-emerald-300' : 'text-slate-500'
                }`
              }
            >
              <Icon size={19} />

              {label === 'Transactions'
                ? 'Activity'
                : label === 'EMI Manager'
                  ? 'EMI'
                  : label === 'Dashboard'
                    ? 'Home'
                    : label}
            </NavLink>
          ))}
        </nav>

        {/* Page Content */}
        <main className="mobile-bottom mx-auto max-w-[1440px] px-4 py-6 sm:px-7 lg:px-9">
          <Outlet />
        </main>
      </div>

      {/* First Time Profile Setup */}
      {!profile && (
        <ProfileSetup onComplete={setProfile} />
      )}

      {/* Edit Profile */}
      {editProfile && profile && (
        <ProfileSetup
          initialProfile={profile}
          onComplete={handleProfileSave}
          onClose={() => setEditProfile(false)}
        />
      )}
    </div>
  )
}
