'use client'

import { useState, useEffect } from 'react'
import { createBrowserClient } from '@supabase/ssr'
import { useRouter } from 'next/navigation'

interface Order {
  id: string
  currency: string
  amount_usd: number
  amount_local: number
  status: string
  license_keys: Record<string, string>
  created_at: string
  order_items: Array<{
    template_id: string
    price_usd: number
    license_key: string
    templates: {
      id: string
      title: string
      subtitle: string
      category_name: string
      framework: string
      preview_images: string[]
      source_files_url: string | null
      figma_url: string | null
    }
  }>
}

interface Customization {
  id: string
  template_id: string
  prompt: string
  status: string
  created_at: string
  generated_files: Record<string, string> | null
}

export default function DashboardPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'orders' | 'customizations' | 'profile'>('orders')
  const [orders, setOrders] = useState<Order[]>([])
  const [customizations, setCustomizations] = useState<Customization[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<{ email: string; full_name: string | null } | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [ordersRes, customizationsRes, userRes] = await Promise.all([
        fetch('/api/orders'),
        fetch('/api/customizations'),
        fetch('/api/auth/profile'),
      ])

      if (ordersRes.ok) {
        const data = await ordersRes.json()
        setOrders(data.orders || [])
      }

      if (customizationsRes.ok) {
        const data = await customizationsRes.json()
        setCustomizations(data.customizations || [])
      }

      if (userRes.ok) {
        const data = await userRes.json()
        setUser(data.profile)
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatPrice = (usd: number, currency = 'USD') => {
    const rates = { USD: 1, SAR: 3.75, AED: 3.67, JOD: 0.71, EUR: 0.92 }
    const symbols = { USD: '$', SAR: 'SAR ', AED: 'AED ', JOD: 'JOD ', EUR: '€' }
    const rate = rates[currency as keyof typeof rates] || 1
    const symbol = symbols[currency as keyof typeof symbols] || '$'
    return `${symbol}${Math.round(usd * rate).toLocaleString()}`
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  const statusColors: Record<string, string> = {
    completed: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    pending: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    failed: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
    refunded: 'bg-nahdi-500/20 text-nahdi-400 border-nahdi-500/30',
  }

  const customizationStatusColors: Record<string, string> = {
    completed: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    processing: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    pending: 'bg-nahdi-500/20 text-nahdi-400 border-nahdi-500/30',
    failed: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-grid-pattern flex flex-col">
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-nahdi-500 border-t-transparent"></div>
        </div>
      </div>
    )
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

            <div className="flex items-center gap-4">
              <a href="/marketplace" className="btn-ghost">Marketplace</a>
              <div className="flex items-center gap-3">
                <span className="text-sm text-nahdi-200">{user?.full_name || user?.email}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-nahdi-300 mt-1">Manage your purchases, customizations, and account</p>
        </div>

        {/* Tab Navigation */}
        <div className="glass-panel rounded-2xl p-1 mb-6">
          <div className="flex gap-1">
            {(['orders', 'customizations', 'profile'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  activeTab === tab
                    ? 'nahdi-gradient text-white shadow-md'
                    : 'text-nahdi-400 hover:text-white'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div className="glass-panel rounded-2xl overflow-hidden">
            {orders.length === 0 ? (
              <div className="p-12 text-center">
                <i className="fa-solid fa-bag-shopping text-nahdi-400 text-4xl mb-4"></i>
                <h2 className="font-display text-xl font-bold text-white mb-2">No orders yet</h2>
                <p className="text-nahdi-300 mb-6">Start building with our premium templates</p>
                <a href="/marketplace" className="btn-primary inline-flex">Browse Templates</a>
              </div>
            ) : (
              <div className="divide-y divide-nahdi-500/20">
                {orders.map(order => (
                  <div key={order.id} className="p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl nahdi-gradient flex items-center justify-center">
                          <i className="fa-solid fa-receipt text-white"></i>
                        </div>
                        <div>
                          <p className="font-bold text-white">Order #{order.id.slice(0, 8).toUpperCase()}</p>
                          <p className="text-xs text-nahdi-300">{formatDate(order.created_at)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${statusColors[order.status] || 'bg-nahdi-800 text-nahdi-300 border-nahdi-500/30'}`}>
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                        <span className="font-display font-bold text-lg text-white">{formatPrice(order.amount_usd, order.currency)}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {order.order_items.map((item, i) => (
                        <div key={i} className="flex items-center gap-3 p-3 bg-nahdi-900/50 rounded-xl">
                          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-nahdi-600 to-nahdi-800 flex items-center justify-center">
                            <i className="fa-solid fa-file-code text-white"></i>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-white truncate">{item.templates.title}</p>
                            <p className="text-xs text-nahdi-300">{item.templates.category_name} • {item.templates.framework}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-nahdi-400">License Key</p>
                            <code className="bg-nahdi-950 px-2 py-0.5 rounded text-[10px] text-nahdi-200 font-mono">{item.license_key}</code>
                          </div>
                        </div>
                      ))}
                    </div>

                    {order.status === 'completed' && (
                      <div className="mt-4 flex flex-wrap gap-3">
                        {order.order_items.map((item, i) => (
                          <a
                            key={i}
                            href={`/api/download/${item.template_id}`}
                            className="btn-secondary text-sm"
                          >
                            <i className="fa-solid fa-download mr-1.5"></i>
                            Download {item.templates.title.split('—')[0].trim()}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Customizations Tab */}
        {activeTab === 'customizations' && (
          <div className="glass-panel rounded-2xl overflow-hidden">
            {customizations.length === 0 ? (
              <div className="p-12 text-center">
                <i className="fa-solid fa-wand-magic-sparkles text-nahdi-400 text-4xl mb-4"></i>
                <h2 className="font-display text-xl font-bold text-white mb-2">No AI customizations yet</h2>
                <p className="text-nahdi-300 mb-6">Purchase a template and use AI to customize it for your brand</p>
                <a href="/marketplace" className="btn-primary inline-flex">Browse Templates</a>
              </div>
            ) : (
              <div className="divide-y divide-nahdi-500/20">
                {customizations.map(custom => (
                  <div key={custom.id} className="p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="flex-1">
                        <p className="font-bold text-white mb-1">Template: {custom.template_id}</p>
                        <p className="text-sm text-nahdi-300 mb-2">Prompt: {custom.prompt}</p>
                        <p className="text-xs text-nahdi-400">{formatDate(custom.created_at)}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${customizationStatusColors[custom.status] || 'bg-nahdi-800 text-nahdi-300 border-nahdi-500/30'}`}>
                          {custom.status.charAt(0).toUpperCase() + custom.status.slice(1)}
                        </span>
                        {custom.status === 'completed' && custom.generated_files && (
                          <a
                            href={`/api/customizations/${custom.id}/download`}
                            className="btn-secondary text-sm"
                          >
                            <i className="fa-solid fa-download mr-1.5"></i>
                            Download Customization
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="glass-panel rounded-2xl p-6 max-w-md">
            <h2 className="font-display text-xl font-bold text-white mb-6">Profile Settings</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-nahdi-200 mb-1.5">Email</label>
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="w-full bg-nahdi-950/90 border border-nahdi-500/30 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-nahdi-300/60 cursor-not-allowed opacity-70"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-nahdi-200 mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={user?.full_name || ''}
                  placeholder="Enter your full name"
                  className="w-full bg-nahdi-950/90 border border-nahdi-500/30 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-nahdi-300/60 focus:outline-none focus:border-nahdi-400"
                />
              </div>
              <button className="w-full py-3 rounded-xl nahdi-gradient text-white font-bold text-sm shadow-lg hover:opacity-95 transition-all">
                Save Changes
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-nahdi-500/20 bg-nahdi-950/90 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-nahdi-400">
          <p>© 2026 Crafto AI Marketplace. Crafted in Royal Nahdi Purple.</p>
        </div>
      </footer>
    </div>
  )
}