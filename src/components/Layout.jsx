
import { Outlet } from 'react-router-dom'
import ProfileSetup, { getProfile } from './ProfileSetup'
import { useState } from 'react'

export default function Layout() {
  const [profile, setProfile] = useState(getProfile)

  return (
    <div className="min-h-screen bg-[#0b1120] text-slate-100">

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-7 lg:px-9">
        <Outlet />
      </main>

      {!profile && (
        <ProfileSetup onComplete={setProfile} />
      )}

    </div>
  )
}
