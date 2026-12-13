
import { useState } from 'react'
import {
  Plus,
  CreditCard,
  CalendarDays,
  Wallet,
  CheckCircle2,
} from 'lucide-react'

import { useFinance } from '../context/FinanceContext'
import { getProfile } from '../components/ProfileSetup'
import {
  getEmiStats,
  money,
  formatDate,
} from '../utils/finance'

import EmiForm from '../components/EmiForm'
import EmiPaymentForm from '../components/EmiPaymentForm'

export default function Dashboard() {
  const {
    emis,
    addEmi,
    recordEmiPayment,
  } = useFinance()

  const [showEmiForm, setShowEmiForm] = useState(false)
  const [selectedEmi, setSelectedEmi] = useState(null)

  const profile = getProfile()

  // Get user's first name
  const firstName = profile?.name
    ? profile.name.trim().split(/\s+/)[0]
    : 'User'

  // Calculate EMI pending amount
  const getPendingAmount = item => {
    if ((item.type || 'loan') === 'loan') {
      return getEmiStats(item).pendingAmount
    }

    if (item.type === 'finance') {
      if (item.frequency === '15 Days') {
        return Math.max(
          0,
          Number(item.balanceAmount ??
            (Number(item.payableAmount || 0) *
              Number(item.totalDue || 0) -
              Number(item.paidAmount || 0)))
        )
      }

      return Math.max(
        0,
        Number(item.payableAmount || 0) -
          Number(item.paidAmount || 0)
      )
    }

    return Math.max(
      0,
      Number(item.totalAmount || 0) -
        Number(item.paidAmount || 0)
    )
  }

  // Save new EMI
  const handleAddEmi = item => {
    addEmi(item)
    setShowEmiForm(false)
  }

  // Record EMI payment
  const handleRecordPayment = payment => {
    if (!selectedEmi) return

    recordEmiPayment(selectedEmi.id, payment)
    setSelectedEmi(null)
  }

  return (
    <div className="space-y-6">

      {/* =========================
          WELCOME TITLE CARD
      ========================= */}


<section className="relative overflow-hidden rounded-3xl border border-white/80 bg-gradient-to-br
 from-emerald-400 via-blue-200 to-violet-400 p-7 shadow-[0_12px_40px_rgba(21,150,106,0.10)] 
 backdrop-blur-xl sm:p-9">

  <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full
   bg-emerald-200/30 blur-3xl" />

  <div className="pointer-events-none absolute -bottom-16 -left-10 h-40 w-40 rounded-full 
bg-violet-200/30 blur-3xl" />

  {/* Existing Welcome Card Content Goes Here */}



       
<div className="space-y-1">

  <h2 className="text-xl font-bold">
    <span className="finora-gradient-text">
      Hi {firstName}
    </span>
    <span className="ml-1">
      🤗
    </span>
  </h2>

  <h1 className="finora-gradient-text text-3xl font-extrabold tracking-tight">
    Welcome to FINORA
  </h1>

</div>


        <p className="mt-2 text-sm text-gray-500">
          Manage your EMI payments easily.
        </p>

        <div className="mt-5 flex items-center gap-2 text-xs text-gray-400">
          <CalendarDays size={15} />

          {new Date().toLocaleDateString('en-IN', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </div>

      </section>


      {/* =========================
          ADD EMI CARD
      ========================= */}


<section className="group relative overflow-hidden rounded-3xl border border-emerald-100/80 
bg-gradient-to-br from-white to-emerald-300 p-6 shadow-[0_8px_30px_rgba(21,150,106,0.07)] backdrop-blur-xl transition-all duration-300 ease-out hover:scale-[1.02] hover:border-emerald-200 hover:shadow-[0_18px_40px_rgba(21,150,106,0.15)] sm:p-7">

  <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-emerald-200/30 blur-3xl transition-all duration-300 group-hover:bg-emerald-300/40" />

  {/* Existing EMI Manager Content Goes Here */}



        <div className="flex items-center gap-3">

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <CreditCard size={23} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900">
              EMI Manager
            </h2>

            <p className="text-sm text-gray-500">
              Add and manage your EMI details.
            </p>
          </div>

        </div>

        <button
          onClick={() => setShowEmiForm(true)}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl backdrop-blur-xl 
          bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition-all hover:bg-emerald-700 hover:scale-[1.02]"
        >
          <Plus size={18} />
          Add New EMI
        </button>

      </section>


      {/* =========================
          EMI RECORDS
      ========================= */}

      <section className="space-y-4">

        <div className="flex items-center justify-between">

          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Your EMI Records
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              All your EMI entries in one place.
            </p>
          </div>

          <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
            {emis.length} Records
          </span>

        </div>


        {/* EMI GRID */}

        {emis.length > 0 ? (

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

            {emis.map(item => {

              const pending = getPendingAmount(item)

              const isLoan =
                (item.type || 'loan') === 'loan'

              const isFinance =
                item.type === 'finance'

              const paymentAmount =
                isLoan
                  ? item.emiAmount
                  : item.payableAmount

              const canRecord = pending > 0

              return (

                <div
                  key={item.id}
                  className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                >

                  {/* CARD HEADER */}

                  <div className="flex items-start justify-between">

                    <div className="flex items-center gap-3">

                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                        <Wallet size={21} />
                      </div>

                      <div>

                        <h3 className="font-bold text-gray-900">
                          {item.name}
                        </h3>

                        <p className="mt-1 text-xs text-gray-500">
                          {isLoan
                            ? item.lender || 'Loan'
                            : isFinance
                              ? `${item.frequency} Finance`
                              : 'Other EMI'}
                        </p>

                      </div>

                    </div>

                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase text-emerald-700">
                      {item.type || 'Loan'}
                    </span>

                  </div>


                  {/* CARD DETAILS */}

                  <div className="mt-5 grid grid-cols-2 gap-3">

                    <div className="rounded-xl bg-gray-50 p-3">

                      <p className="text-xs text-gray-500">
                        {isLoan ? 'Monthly EMI' : 'Payment Amount'}
                      </p>

                      <p className="mt-1 text-lg font-bold text-gray-900">
                        {money(paymentAmount || 0)}
                      </p>

                    </div>

                    <div className="rounded-xl bg-rose-50 p-3">

                      <p className="text-xs text-rose-600">
                        Pending Amount
                      </p>

                      <p className="mt-1 text-lg font-bold text-rose-700">
                        {money(pending)}
                      </p>

                    </div>

                  </div>


                  {/* EXTRA DETAILS */}

                  <div className="mt-4 space-y-3 border-t border-gray-100 pt-4">

                    {isLoan && (

                      <>
                        <div className="flex justify-between text-sm">

                          <span className="text-gray-500">
                            Loan Amount
                          </span>

                          <span className="font-semibold text-gray-800">
                            {money(item.loanAmount)}
                          </span>

                        </div>

                        <div className="flex justify-between text-sm">

                          <span className="text-gray-500">
                            Installments
                          </span>

                          <span className="font-semibold text-gray-800">
                            {item.paidInstallments || 0} / {item.tenure}
                          </span>

                        </div>

                        <div className="flex justify-between text-sm">

                          <span className="text-gray-500">
                            Next Payment
                          </span>

                          <span className="font-semibold text-gray-800">
                            {formatDate(item.nextDate)}
                          </span>

                        </div>
                      </>

                    )}

                    {isFinance && (

                      <>
                        <div className="flex justify-between text-sm">

                          <span className="text-gray-500">
                            Total Amount
                          </span>

                          <span className="font-semibold text-gray-800">
                            {money(item.totalAmount)}
                          </span>

                        </div>

                        <div className="flex justify-between text-sm">

                          <span className="text-gray-500">
                            Paid Amount
                          </span>

                          <span className="font-semibold text-emerald-600">
                            {money(item.paidAmount)}
                          </span>

                        </div>
                      </>

                    )}

                    {!isLoan && !isFinance && (

                      <div className="flex justify-between text-sm">

                        <span className="text-gray-500">
                          Start Date
                        </span>

                        <span className="font-semibold text-gray-800">
                          {formatDate(item.startDate)}
                        </span>

                      </div>

                    )}

                  </div>


                  {/* RECORD EMI BUTTON */}

                  <button
                    disabled={!canRecord}
                    onClick={() => setSelectedEmi(item)}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
                  >

                    {canRecord ? (
                      <>
                        <CheckCircle2 size={17} />
                        Record EMI
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={17} />
                        Completed
                      </>
                    )}

                  </button>

                </div>

              )

            })}

          </div>

        ) : (

          /* EMPTY STATE */

          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-12 text-center">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <CreditCard size={27} />
            </div>

            <h3 className="mt-4 font-bold text-gray-900">
              No EMI Records Yet
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Add your first EMI to get started.
            </p>

            <button
              onClick={() => setShowEmiForm(true)}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
            >
              <Plus size={17} />
              Add EMI
            </button>

          </div>

        )}

      </section>


      {/* =========================
          ADD EMI MODAL
      ========================= */}

      {showEmiForm && (

        <EmiForm
          onClose={() => setShowEmiForm(false)}
          onSave={handleAddEmi}
        />

      )}


      {/* =========================
          RECORD EMI MODAL
      ========================= */}

      {selectedEmi && (

        <EmiPaymentForm
          emi={selectedEmi}
          onClose={() => setSelectedEmi(null)}
          onSave={handleRecordPayment}
        />

      )}

    </div>
  )
}
