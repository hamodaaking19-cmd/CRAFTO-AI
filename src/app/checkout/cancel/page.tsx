'use client'

import { useRouter } from 'next/navigation'

export default function CheckoutCancelPage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-grid-pattern flex flex-col selection:bg-nahdi-500 selection:text-white">
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="glass-panel rounded-2xl p-10 max-w-lg w-full text-center">
          <div className="w-20 h-20 rounded-full bg-nahdi-900 border border-nahdi-500/30 flex items-center justify-center mx-auto mb-6">
            <i className="fa-solid fa-xmark text-nahdi-300 text-3xl"></i>
          </div>
          <h1 className="font-display text-3xl font-bold text-white mb-3">Payment Cancelled</h1>
          <p className="text-nahdi-300 mb-6">
            Your payment was not completed. No charge was made.
          </p>

          <div className="flex flex-col gap-3">
            <button onClick={() => router.push('/checkout')} className="btn-primary">
              Try Checkout Again
            </button>
            <a href="/marketplace" className="text-nahdi-300 hover:text-white text-sm">
              Back to marketplace
            </a>
          </div>
        </div>
      </main>
    </div>
  )
}
