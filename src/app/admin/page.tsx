'use client'

import { useState, useEffect } from 'react'
import { createBrowserClient } from '@supabase/ssr'

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({ totalOrders: 0, totalRevenue: 0 })
  const [templates, setTemplates] = useState<any[]>([])
  const [editingPrice, setEditingPrice] = useState<string | null>(null)
  const [newPrice, setNewPrice] = useState('')
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const { data: orders } = await supabase.from('orders').select('amount_usd')
      const totalOrders = orders?.length || 0
      const totalRevenue = orders?.reduce((acc, order) => acc + (order.amount_usd || 0), 0) || 0
      setStats({ totalOrders, totalRevenue })

      const { data: tpls } = await supabase.from('templates').select('*')
      setTemplates(tpls || [])
    } catch (error) {
      console.error('Failed to fetch admin data:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleTemplateStatus = async (id: string, currentStatus: boolean) => {
    await supabase.from('templates').update({ is_active: !currentStatus }).eq('id', id)
    fetchData()
  }

  const handlePriceChange = async (templateId: string) => {
    try {
      const priceNum = parseFloat(newPrice)
      if (isNaN(priceNum) || priceNum < 0) {
        alert('Invalid price value')
        return
      }

      await supabase.from('templates').update({ price_usd: Math.round(priceNum) }).eq('id', templateId)
      setEditingPrice(null)
      setNewPrice('')
      fetchData()
    } catch (error) {
      console.error('Failed to update price:', error)
      alert('Failed to update price. Please try again.')
    }
  }

  return (
    <div className="min-h-screen bg-nahdi-950 text-white p-8">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="space-y-8">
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

          <div className="glass-panel p-6 rounded-2xl">
            <h2 className="text-xl font-bold mb-4">Manage Templates</h2>
            <table className="w-full text-left">
              <thead>
                <tr className="text-nahdi-400 text-sm">
                  <th className="pb-4">Title</th>
                  <th className="pb-4">Price</th>
                  <th className="pb-4">Status</th>
                  <th className="pb-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {templates.map(tpl => (
                  <tr key={tpl.id} className="border-t border-nahdi-500/20">
                    <td className="py-4">{tpl.title}</td>
                    <td className="py-4">
                      {editingPrice === tpl.id ? (
                        <input
                          type="number"
                          value={newPrice}
                          onChange={(e) => setNewPrice(e.target.value)}
                          className="border border-nahdi-500 px-2 py-1 w-full bg-nahdi-900 text-white rounded"
                          autoFocus
                        />
                      ) : (
                        <span className="text-nahdi-300">${tpl.price_usd}</span>
                      )}
                    </td>
                    <td className="py-4">{tpl.is_active ? 'Active' : 'Inactive'}</td>
                    <td className="py-4 flex items-center gap-2">
                      <button
                        onClick={() => toggleTemplateStatus(tpl.id, tpl.is_active)}
                        className="text-xs bg-nahdi-800 hover:bg-nahdi-700 px-3 py-1 rounded text-white"
                      >
                        Toggle Status
                      </button>
                      {editingPrice === tpl.id ? (
                        <>
                          <button
                            onClick={() => handlePriceChange(tpl.id)}
                            className="text-xs bg-emerald-600 hover:bg-emerald-500 px-3 py-1 rounded text-white font-bold"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingPrice(null)}
                            className="text-xs bg-rose-600 hover:bg-rose-500 px-3 py-1 rounded text-white"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => {
                            setEditingPrice(tpl.id)
                            setNewPrice(tpl.price_usd.toString())
                          }}
                          className="text-xs bg-nahdi-600 hover:bg-nahdi-500 px-3 py-1 rounded text-white"
                        >
                          Edit Price
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
