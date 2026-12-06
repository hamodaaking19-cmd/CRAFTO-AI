'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createBrowserClient } from '@supabase/ssr'

export default function CheckoutSuccessPage() {
  const params = useParams<{ session_id?: string }>()
  const router = useRouter()
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
  const [order, setOrder] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const sessionId = params.session_id
    if (!sessionId) {
      setLoading(false)
      return
    }

    async function fetchOrder() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      // Find the order by stripe session id
      const { data: orders } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', user.id)
        .eq('stripe_session_id', sessionId)
        .order('created_at', { ascending: false })
        .limit(1)

      if (orders?.[0]) setOrder(orders[0])
      setLoading(false)
    }

    fetchOrder()
  }, [params.session_id, supabase])

  return (
    <div className="min-h-screen bg-grid-pattern flex flex-col selection:bg-nahdi-500 selection:text-white">
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="glass-panel rounded-2xl p-10 max-w-lg w-full text-center">
          <div className="w-20 h-20 rounded-full nahdi-gradient flex items-center justify-center mx-auto mb-6">
            <i className="fa-solid fa-check text-white text-3xl"></i>
          </div>
          <h1 className="font-display text-3xl font-bold text-white mb-3">Thank You!</h1>
          <p className="text-nahdi-300 mb-6">
            Your payment was successful. Your templates are ready to download.
          </p>

          {loading ? (
            <div className="text-nahdi-400 text-sm mb-6">
              <i className="fa-solid fa-spinner fa-spin mr-2"></i> Loading your order...
            </div>
          ) : (
            order?.license_keys && (
              <div className="text-left bg-nahdi-950/80 rounded-xl p-4 mb-6 border border-nahdi-500/20">
                <h2 className="font-bold text-white text-sm mb-3">Your License Keys</h2>
                <div className="space-y-2 text-xs text-nahdi-200">
                  {Object.entries(order.license_keys).map(([key, license]) => (
                    <div key={key} className="flex flex-col">
                      <span className="text-nahdi-400">Template {key.slice(0, 8)}</span>
                      <code className="font-mono bg-nahdi-900 rounded px-2 py-1 break-all">
                        {license}
                      </code>
                    </div>
                  ))}
                </div>
              </div>
            )
          )}

          <div className="flex flex-col gap-3">
            <button onClick={() => router.push('/dashboard')} className="btn-primary">
              Go to My Dashboard
            </button>
            <a href="/marketplace" className="text-nahdi-300 hover:text-white text-sm">
              Continue browsing templates
            </a>
          </div>
        </div>
      </main>
    </div>
  )
}
