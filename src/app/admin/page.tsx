'use client'

import { useState, useEffect } from 'react'
import { createBrowserClient } from '@supabase/ssr'

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({ totalOrders: 0, totalRevenue: 0 })
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const { data: orders } = await supabase.from('orders').select('amount_usd')
      const totalOrders = orders?.length || 0
      const totalRevenue = orders?.reduce((acc, order) => acc + order.amount_usd, 0) || 0
      setStats({ totalOrders, totalRevenue })
    } catch (error) {
      console.error('Failed to fetch admin stats:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-nahdi-950 text-white p-8">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>
      {loading ? (
        <p>Loading stats...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass-panel p-6 rounded-2xl">
            <h2 className="text-nahdi-300">Total Orders</h2>
            <p className="text-4xl font-bold">{stats.totalOrders}</p>
          </div>
          <div className="glass-panel p-6 rounded-2xl">
            <h2 className="text-nahdi-300">Total Revenue</h2>
            <p className="text-4xl font-bold">${stats.totalRevenue.toLocaleString()}</p>
          </div>
        </div>
      )}
    </div>
  )
}