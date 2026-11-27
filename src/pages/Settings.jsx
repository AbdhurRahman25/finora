
import { useRef, useState } from 'react'
import {
  Download,
  Upload,
  Trash2,
  Database,
  ShieldCheck,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useFinance } from '../context/FinanceContext'
import {
  todayISO,
  monthKey,
  money,
  formatAmount,
  parseAmount,
} from '../utils/finance'

export default function Settings() {
  const finance = useFinance()
  const fileRef = useRef(null)

  const currentMonth = monthKey(todayISO())
  const [opening, setOpening] = useState(
    String(finance.openingBalances[currentMonth] ?? 0)
  )

  const saveOpening = () => {
    finance.setOpeningBalance(currentMonth, parseAmount(opening))
    toast.success('Opening balance saved')
  }

  const exportData = () => {
    const backup = {
      transactions: finance.transactions,
      emis: finance.emis,
      openingBalances: finance.openingBalances,
    }

    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: 'application/json',
    })

    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')

    anchor.href = url
    anchor.download = 'finora-backup.json'
    anchor.click()

    URL.revokeObjectURL(url)
    toast.success('Backup downloaded')
  }

  const importData = event => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()

    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result)

        if (
          !Array.isArray(parsed.transactions) ||
          !Array.isArray(parsed.emis)
        ) {
          throw new Error('Invalid backup')
        }

        const importedData = {
          transactions: parsed.transactions,
          emis: parsed.emis,
          openingBalances: parsed.openingBalances || {},
        }

        localStorage.setItem(
          'finora-finance-v1',
          JSON.stringify(importedData)
        )

        toast.success('Backup imported. Refreshing...')
        window.location.reload()
      } catch {
        toast.error('Invalid backup file')
      }
    }

    reader.readAsText(file)
    event.target.value = ''
  }

  const reset = () => {
    if (
      window.confirm(
        'Permanently delete all finance data stored in this browser? Export a backup first if needed.'
      )
    ) {
      finance.resetData()
      toast.success('All finance data cleared')
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <p className="text-sm text-slate-400">
          Manage your app data and preferences
        </p>
        <h2 className="mt-1 font-[Manrope] text-2xl font-extrabold">
          Settings
        </h2>
      </div>

      <section className="panel p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-emerald-400/10 p-3 text-emerald-300">
            <Database />
          </div>
          <div>
            <h3 className="font-bold">Data Management</h3>
            <p className="text-xs text-slate-500">
              Back up or restore your finance records
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <button
            className="btn-secondary justify-start"
            onClick={exportData}
          >
            <Download size={17} /> Export Backup (JSON)
          </button>

          <button
            className="btn-secondary justify-start"
            onClick={() => fileRef.current?.click()}
          >
            <Upload size={17} /> Import Backup
          </button>

          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={importData}
          />
        </div>

        <p className="mt-3 text-xs leading-5 text-slate-500">
          Your records are saved in this browser's LocalStorage. Export a
          backup regularly. Clearing browser data may erase your records.
        </p>
      </section>

      <section className="panel p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-violet-400/10 p-3 text-violet-300">
            <Database />
          </div>
          <div>
            <h3 className="font-bold">Monthly Opening Balance</h3>
            <p className="text-xs text-slate-500">
              Set the balance carried into the current month ({currentMonth})
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            className="field"
            inputMode="decimal"
            value={formatAmount(opening)}
            onChange={event =>
              setOpening(event.target.value.replace(/[^\d.]/g, ''))
            }
            placeholder="Opening balance in ₹"
          />

          <button
            className="btn-primary shrink-0"
            onClick={saveOpening}
          >
            Save Opening Balance
          </button>
        </div>

        <p className="mt-2 text-xs text-slate-500">
          This amount is added to this month's income and expenses to
          calculate the current balance.
        </p>
      </section>

      <section className="panel p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-cyan-400/10 p-3 text-cyan-300">
            <ShieldCheck />
          </div>
          <div>
            <h3 className="font-bold">Privacy & Storage</h3>
            <p className="text-xs text-slate-500">
              Current app storage information
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-2 text-sm text-slate-400">
          <p>• Currency: Indian Rupee (₹)</p>
          <p>• Storage: Local browser storage</p>
          <p>• Backend: Not connected yet</p>
          <p>• Data is not synced across devices or browsers</p>
          <p>• Profile details are also stored in this browser</p>
        </div>
      </section>

      <section className="rounded-2xl border border-rose-500/20 bg-rose-500/[.04] p-5">
        <div className="flex items-center gap-3">
          <Trash2 className="text-rose-300" />
          <div>
            <h3 className="font-bold text-rose-200">Danger Zone</h3>
            <p className="text-xs text-slate-500">
              Remove all locally stored finance records
            </p>
          </div>
        </div>

        <button
          className="mt-4 inline-flex items-center gap-2 rounded-lg border border-rose-500/30 px-4 py-2 text-sm font-semibold text-rose-300 hover:bg-rose-500/10"
          onClick={reset}
        >
          <Trash2 size={16} /> Clear All Finance Data
        </button>
      </section>
    </div>
  )
}
