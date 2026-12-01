'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface CartItem {
  id: string
  title: string
  categoryName: string
  priceUSD: number
  framework: string
}

export default function CheckoutPage() {
  const router = useRouter()
  const [cart, setCart] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [currency, setCurrency] = useState<'USD' | 'SAR' | 'AED' | 'JOD' | 'EUR'>('USD')

  const CURRENCIES = {
    USD: { symbol: '$', rate: 1 },
    SAR: { symbol: 'SAR ', rate: 3.75 },
    AED: { symbol: 'AED ', rate: 3.67 },
    JOD: { symbol: 'JOD ', rate: 0.71 },
    EUR: { symbol: '€', rate: 0.92 },
  } as const

  useEffect(() => {
    // In a real app, fetch cart from context/localStorage
    // For now, simulate empty cart
    setLoading(false)
  }, [])

  const formatPrice = (usd: number) => {
    const curr = CURRENCIES[currency]
    return `${curr.symbol}${Math.round(usd * curr.rate).toLocaleString()}`
  }

  const subtotal = cart.reduce((sum, item) => sum + item.priceUSD, 0)

  const handleCheckout = async () => {
    if (cart.length === 0) return

    setProcessing(true)
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map(item => ({ templateId: item.id })),
          currency,
        }),
      })

      const data = await response.json()
      if (data.url) {
        window.location.href = data.url
      } else {
        alert(data.error || 'Checkout failed')
      }
    } catch (error) {
      console.error('Checkout error:', error)
      alert('An error occurred during checkout')
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="min-h-screen bg-grid-pattern flex flex-col selection:bg-nahdi-500 selection:text-white">
      <header className="sticky top-0 z-40 glass-panel border-b border-nahdi-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 gap-4">
            <a href="/" className="flex items-center gap-3 shrink-0">
              <div className="w-10 h-10 rounded-xl nahdi-gradient flex items-center justify-center">
                <i className="fa-solid fa-wand-magic-sparkles text-white text-lg"></i>
              </div>
              <span className="font-display font-bold text-2xl tracking-tight text-white">Crafto<span className="text-nahdi-400">AI</span></span>
            </a>

            <div className="flex items-center gap-2">
              <select value={currency} onChange={(e) => setCurrency(e.target.value as typeof currency)} className="bg-nahdi-950/90 border border-nahdi-500/30 text-nahdi-200 text-xs font-semibold rounded-lg px-2.5 py-2 focus:outline-none focus:border-nahdi-400">
                <option value="USD">USD ($)</option>
                <option value="SAR">SAR (﷼)</option>
                <option value="AED">AED (د.إ)</option>
                <option value="JOD">JOD (د.أ)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Cart Items */}
          <div className="lg:w-2/3">
            <h1 className="font-display text-3xl font-bold text-white mb-6">Checkout</h1>

            {cart.length === 0 ? (
              <div className="glass-panel rounded-2xl p-12 text-center">
                <i className="fa-solid fa-bag-shopping text-nahdi-400 text-4xl mb-4"></i>
                <h2 className="font-display text-xl font-bold text-white mb-2">Your cart is empty</h2>
                <p className="text-nahdi-300 mb-6">Add some templates to get started</p>
                <a href="/marketplace" className="btn-primary inline-flex">Browse Templates</a>
              </div>
            ) : (
              <>
                <div className="glass-panel rounded-2xl overflow-hidden">
                  {cart.map((item, index) => (
                    <div key={item.id} className={`flex items-center gap-4 p-4 ${index > 0 ? 'border-t border-nahdi-500/20' : ''}`}>
                      <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-nahdi-600 to-nahdi-800 flex items-center justify-center">
                        <i className="fa-solid fa-file-code text-white text-2xl"></i>
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-white">{item.title}</h3>
                        <p className="text-xs text-nahdi-300">{item.categoryName} • {item.framework}</p>
                      </div>
                      <span className="font-display font-bold text-lg text-white">{formatPrice(item.priceUSD)}</span>
                    </div>
                  ))}
                </div>

                {/* Promo Code */}
                <div className="mt-6 glass-panel rounded-2xl p-4">
                  <div className="flex gap-3">
                    <input type="text" placeholder="Promo code (e.g., NAHDI40)" className="flex-1 bg-nahdi-950/90 border border-nahdi-500/30 rounded-xl px-4 py-3 text-white placeholder-nahdi-300/60 focus:outline-none focus:border-nahdi-400" />
                    <button className="btn-primary whitespace-nowrap">Apply</button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:w-1/3">
            <div className="glass-panel rounded-2xl p-6 sticky top-24">
              <h2 className="font-display text-xl font-bold text-white mb-4">Order Summary</h2>

              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-nahdi-300">Subtotal ({cart.length} items)</span>
                  <span className="font-semibold text-white">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-nahdi-300">Discount</span>
                  <span className="font-semibold text-emerald-400">-{formatPrice(0)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-nahdi-300">Tax</span>
                  <span className="font-semibold text-white">{formatPrice(0)}</span>
                </div>
                <div className="border-t border-nahdi-500/20 pt-3 flex justify-between">
                  <span className="font-display font-bold text-lg text-white">Total</span>
                  <span className="font-display font-bold text-xl text-white">{formatPrice(subtotal)}</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                disabled={cart.length === 0 || processing}
                className="w-full py-3.5 rounded-xl nahdi-gradient text-white font-bold text-sm shadow-lg hover:opacity-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {processing ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin"></i>
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-lock"></i>
                    <span>Pay {formatPrice(subtotal)}</span>
                  </>
                )}
              </button>

              <p className="text-center text-[11px] text-nahdi-400 mt-4"><i className="fa-solid fa-shield-check text-emerald-400 mr-1"></i> Secure checkout powered by Stripe</p>

              <div className="mt-6 pt-6 border-t border-nahdi-500/20 space-y-2 text-xs text-nahdi-300">
                <div className="flex items-center gap-2"><i className="fa-solid fa-check text-emerald-400"></i> Instant download after payment</div>
                <div className="flex items-center gap-2"><i className="fa-solid fa-check text-emerald-400"></i> Lifetime updates included</div>
                <div className="flex items-center gap-2"><i className="fa-solid fa-check text-emerald-400"></i> 14-day money-back guarantee</div>
                <div className="flex items-center gap-2"><i className="fa-solid fa-check text-emerald-400"></i> Commercial license included</div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-nahdi-500/20 bg-nahdi-950/90 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-nahdi-400">
          <p>© 2026 Crafto AI Marketplace. Crafted in Royal Nahdi Purple.</p>
        </div>
      </footer>
    </div>
  )
}