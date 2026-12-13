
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md sm:p-5 animate-in fade-in duration-200"
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      {/* Modal Container */}
      <div
        className={`
          relative w-full
          ${wide ? 'max-w-3xl' : 'max-w-lg'}
          max-h-[92vh] overflow-hidden
          rounded-3xl
          border border-white/10
          bg-gradient-to-br from-[#17243a] via-[#111c2e] to-[#0b1424]
          shadow-[0_25px_80px_rgba(0,0,0,0.65)]
          ring-1 ring-white/[0.04]
          animate-in zoom-in-95 slide-in-from-bottom-3 duration-300
        `}
      >
        {/* Decorative Gradient */}
        <div className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-20 h-56 w-56 rounded-full bg-purple-500/10 blur-3xl" />

        {/* Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-white/[0.08] bg-[#111c2e]/90 px-4 py-4 backdrop-blur-xl sm:px-6">
          <div className="min-w-0">
            <h2 className="bg-gradient-to-r from-white via-blue-100 to-cyan-300 bg-clip-text font-[Manrope] text-lg font-extrabold tracking-tight text-transparent sm:text-xl">
              {title}
            </h2>
            <div className="mt-1 h-1 w-12 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400" />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {headerActions}

            <button
              type="button"
              onClick={onClose}
              className="
                group rounded-xl border border-white/10
                bg-white/[0.04] p-2.5
                text-slate-400
                transition-all duration-200
                hover:-rotate-90 hover:border-rose-400/30
                hover:bg-rose-500/10 hover:text-rose-300
                active:scale-90
              "
              aria-label="Close modal"
            >
              <X
                size={19}
                className="transition-transform duration-200"
              />
            </button>
          </div>
        </div>

        {/* Modal Content */}
        <div className="relative max-h-[calc(92vh-76px)] overflow-y-auto p-4 sm:p-6">
          {children}
        </div>
      </div>
    </div>
  )
}
