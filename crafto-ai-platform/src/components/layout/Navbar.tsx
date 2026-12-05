'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { createBrowserClient } from '@supabase/ssr'
import { useCart } from '@/components/cart/CartProvider'

export function Navbar() {
  const { cart, setIsCartOpen } = useCart()
  const [user, setUser] = useState<any>(null)
  const [role, setRole] = useState<string>('user')
  const [loading, setLoading] = useState(true)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )

  useEffect(() => {
    async function getUser() {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          setUser(user)

          // Read role from user_metadata first (most reliable)
          const metaRole = user.user_metadata?.role
          if (metaRole) {
            setRole(metaRole)
          } else {
            // Fallback: query the users table
            const { data: profile } = await supabase
              .from('users')
              .select('role')
              .eq('id', user.id)
              .single()

            if (profile) {
              setRole(profile.role)
            }
          }
        }
      } catch (error) {
        console.error('Navbar auth error:', error)
      } finally {
        setLoading(false)
      }
    }
    getUser()
  }, [])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setRole('user')
    setLoading(false)
    window.location.href = '/'
  }

  return (
    <header className="sticky top-0 z-40 glass-panel border-b border-nahdi-500/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 shrink-0 group">
            <div className="w-10 h-10 rounded-xl nahdi-gradient flex items-center justify-center shadow-lg shadow-nahdi-600/40 group-hover:scale-105 transition-transform">
              <i className="fa-solid fa-wand-magic-sparkles text-white text-lg"></i>
            </div>
            <div>
              <span className="font-display font-bold text-2xl tracking-tight text-white">Crafto<span className="text-nahdi-400">AI</span></span>
              <span className="block text-[10px] text-nahdi-300 uppercase tracking-widest -mt-1">Template Studio</span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center gap-2 px-3.5 py-2.5 rounded-xl nahdi-gradient text-white font-semibold text-xs shadow-lg shadow-nahdi-600/30 hover:opacity-95 transition-all"
            >
              <i className="fa-solid fa-bag-shopping"></i>
              <span className="hidden sm:inline">Cart</span>
              <span className="bg-white text-nahdi-900 text-[11px] font-extrabold px-1.5 py-0.2 rounded-full">{cart.length}</span>
            </button>

            {user ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 p-2 rounded-xl bg-nahdi-900 border border-nahdi-500/30 text-white text-xs font-semibold hover:border-nahdi-400 transition-all"
                >
                  <div className="w-7 h-7 rounded-lg nahdi-gradient flex items-center justify-center font-bold">
                    {user.email?.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden md:inline">{user.email}</span>
                  <i className="fa-solid fa-chevron-down text-[10px] text-nahdi-400"></i>
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-48 glass-panel rounded-2xl border border-nahdi-500/30 py-2 shadow-2xl z-[100]">
                    <Link href="/dashboard" className="block px-4 py-2 text-xs text-nahdi-200 hover:bg-nahdi-800/60 hover:text-white">
                      <i className="fa-solid fa-gauge mr-2"></i> Dashboard
                    </Link>
                    {role === 'admin' && (
                      <Link href="/admin" className="block px-4 py-2 text-xs text-nahdi-400 hover:bg-nahdi-800/60 hover:text-white font-bold">
                        <i className="fa-solid fa-shield-halved mr-2"></i> Admin Panel
                      </Link>
                    )}
                    <button onClick={handleSignOut} className="w-full text-left px-4 py-2 text-xs text-rose-400 hover:bg-nahdi-800/60 hover:text-rose-300 border-t border-nahdi-500/20 mt-1">
                      <i className="fa-solid fa-right-from-bracket mr-2"></i> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/auth/login" className="px-3.5 py-2 rounded-xl bg-nahdi-900 hover:bg-nahdi-800 text-white border border-nahdi-500/30 text-xs font-semibold transition-all">
                  Sign In
                </Link>
                <Link href="/auth/signup" className="hidden sm:inline-block px-3.5 py-2 rounded-xl nahdi-gradient text-white text-xs font-bold shadow-md hover:opacity-95 transition-all">
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}