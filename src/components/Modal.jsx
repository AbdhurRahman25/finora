
import { X } from 'lucide-react'

export default function Modal({
  title,
  onClose,
  children,
  wide = false,
  headerActions = null,
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        className={`w-full ${
          wide ? 'max-w-2xl' : 'max-w-lg'
        } max-h-[90vh] overflow-y-auto rounded-2xl border border-[#2b3a52] bg-[#111c2e] shadow-2xl`}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[#29384e] bg-[#111c2e] px-5 py-4">
          <h2 className="font-[Manrope] text-lg font-bold">{title}</h2>

          <div className="flex items-center gap-2">
            {headerActions}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Close modal"
            >
              <X size={19} />
            </button>
          </div>
        </div>

        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}
