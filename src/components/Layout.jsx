
import { Outlet } from 'react-router-dom'
import { Activity } from 'lucide-react'
import ProfileSetup, { getProfile } from './ProfileSetup'
import { useState } from 'react'

export default function Layout() {
  const [profile, setProfile] = useState(getProfile)

  return (
    <div className="min-h-screen bg-[#0b1120] text-slate-100">

      <header className="border-b border-[#243249] bg-[#0e1829] px-5 py-4">
        <div className="mx-auto flex max-w-[1440px] items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400 text-[#062019]">
            <Activity size={23} />
          </div>

          <div>
            <h1 className="text-lg font-extrabold">
              finora<span className="text-emerald-400">.</span>
            </h1>
            <p className="text-[10px] uppercase tracking-widest text-slate-500">
              Personal Finance
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-7 lg:px-9">
        <Outlet />
      </main>

      {!profile && (
        <ProfileSetup onComplete={setProfile} />
      )}

    </div>
  )
}
