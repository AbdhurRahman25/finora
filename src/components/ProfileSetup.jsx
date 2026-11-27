
import { useState } from 'react'
import toast from 'react-hot-toast'
import { UserRound, Phone, Save } from 'lucide-react'

const PROFILE_KEY = 'finora-profile-v1'

export function getProfile() {
  try {
    return JSON.parse(localStorage.getItem(PROFILE_KEY)) || null
  } catch {
    return null
  }
}

export function saveProfile(profile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
}

export default function ProfileSetup({ onComplete, initialProfile = null, onClose }) {
  const [name, setName] = useState(initialProfile?.name || '')
  const [mobile, setMobile] = useState(initialProfile?.mobile || '')

  const submit = event => {
    event.preventDefault()

    const cleanName = name.trim().replace(/\s+/g, ' ')
    const cleanMobile = mobile.replace(/\D/g, '')

    if (cleanName.length < 2) {
      toast.error('Enter a valid name')
      return
    }

    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      toast.error('Enter a valid 10-digit mobile number')
      return
    }

    const profile = {
      name: cleanName
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' '),
      mobile: cleanMobile,
    }

    saveProfile(profile)
    toast.success(initialProfile ? 'Profile updated' : 'Profile saved')
    onComplete(profile)
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#07111f] p-4">
      <div className="w-full max-w-md rounded-3xl border border-[#2b3a52] bg-[#111c2e] p-6 shadow-2xl sm:p-8">
        <div className="mb-6 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-400/10 text-emerald-300">
            <UserRound size={32} />
          </div>
        </div>

        <div className="mb-7 text-center">
          <h1 className="font-[Manrope] text-2xl font-extrabold text-white">
            {initialProfile ? 'Edit Profile' : 'Welcome to Finora'}
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            {initialProfile ? 'Update your personal details' : "Let's set up your profile"}
          </p>
        </div>

        <form onSubmit={submit} className="space-y-5">
          <label className="block space-y-2 text-sm text-slate-300">
            Your Name
            <input
              className="field"
              value={name}
              onChange={event => setName(event.target.value)}
              placeholder="Enter your name"
              autoComplete="name"
              required
            />
          </label>

          <label className="block space-y-2 text-sm text-slate-300">
            Mobile Number
            <div className="relative">
              <Phone
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                className="field pl-10"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={mobile}
                onChange={event =>
                  setMobile(event.target.value.replace(/\D/g, '').slice(0, 10))
                }
                placeholder="10-digit mobile number"
                autoComplete="tel"
                required
              />
            </div>
          </label>

          <button type="submit" className="btn-primary w-full justify-center">
            <Save size={17} />
            {initialProfile ? 'Save Changes' : 'Continue to Dashboard'}
          </button>

          {initialProfile && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary w-full justify-center"
            >
              Cancel
            </button>
          )}
        </form>
      </div>
    </div>
  )
}
