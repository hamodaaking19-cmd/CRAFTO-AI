'use client'

import { useState, useEffect, useCallback } from 'react'
import { createBrowserClient } from '@supabase/ssr'

interface Template {
  id: string
  number: number
  title: string
  subtitle: string
  category_id: string
  category_name: string
  category_full_name: string
  icon: string
  accent: string
  framework: string
  badge: string | null
  price_usd: number
  sales_count: number
  rating: number
  pages_count: number
  hero_headline: string
  hero_cta: string
}

interface Category {
  id: string
  name: string
  full_name: string
  icon: string
  accent: string
  description: string
}

export default function Marketplace() {
  const [templates, setTemplates] = useState<Template[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [stackFilter, setStackFilter] = useState('all')
  const [badgeFilter, setBadgeFilter] = useState('all')
  const [sortBy, setSortBy] = useState('featured')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [itemsPerPage] = useState(24)

  const fetchCategories = useCallback(async () => {
    try {
      const response = await fetch('/api/categories')
      const data = await response.json()
      if (data.categories) {
        setCategories(data.categories)
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error)
    }
  }, [])

  const fetchTemplates = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: String(currentPage),
        limit: String(itemsPerPage),
        sort: sortBy,
      })
      if (activeCategory !== 'all') params.set('category', activeCategory)
      if (stackFilter !== 'all') params.set('framework', stackFilter)
      if (badgeFilter !== 'all') params.set('badge', badgeFilter)
      if (searchQuery) params.set('search', searchQuery)

      const response = await fetch(`/api/templates?${params.toString()}`)
      const data = await response.json()
      if (data.templates) {
        setTemplates(data.templates)
        setTotalPages(data.pagination.totalPages)
        setTotalItems(data.pagination.totalItems)
      }
    } catch (error) {
      console.error('Failed to fetch templates:', error)
    } finally {
      setLoading(false)
    }
  }, [activeCategory, searchQuery, stackFilter, badgeFilter, sortBy, currentPage, itemsPerPage])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  useEffect(() => {
    fetchTemplates()
  }, [fetchTemplates])

  const handleSearch = (value: string) => {
    setSearchQuery(value)
    setCurrentPage(1)
  }

  const resetFilters = () => {
    setActiveCategory('all')
    setSearchQuery('')
    setStackFilter('all')
    setBadgeFilter('all')
    setSortBy('featured')
    setCurrentPage(1)
  }

  const selectCategory = (catId: string) => {
    setActiveCategory(catId)
    setCurrentPage(1)
  }

  const badgeColors: Record<string, string> = {
    'Best Seller': 'bg-amber-400 text-nahdi-950',
    'AI Powered': 'bg-emerald-400 text-nahdi-950',
    'Hot': 'bg-rose-500 text-white',
    'New': 'bg-white text-nahdi-950',
  }

  const activeCat = categories.find(c => c.id === activeCategory)

  return (
    <div className="min-h-screen bg-grid-pattern flex flex-col selection:bg-nahdi-500 selection:text-white">
      {/* Top Promo Bar */}
      <div className="nahdi-gradient text-white text-xs sm:text-sm py-2 px-4 text-center font-medium tracking-wide flex items-center justify-center gap-2 z-50">
        <span className="bg-white/20 px-2 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider">New 2026</span>
        <span>Unlock 200+ AI-Engineered Templates across 8 Industries — Save 40% with code <strong className="underline decoration-pink-300">NAHDI40</strong></span>
      </div>

      {/* Sticky Header */}
      <header className="sticky top-0 z-40 glass-panel border-b border-nahdi-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 gap-4">
            <a href="/" className="flex items-center gap-3 shrink-0 group">
              <div className="w-10 h-10 rounded-xl nahdi-gradient flex items-center justify-center shadow-lg shadow-nahdi-600/40 group-hover:scale-105 transition-transform">
                <i className="fa-solid fa-wand-magic-sparkles text-white text-lg"></i>
              </div>
              <div>
                <span className="font-display font-bold text-2xl tracking-tight text-white">Crafto<span className="text-nahdi-400">AI</span></span>
                <span className="block text-[10px] text-nahdi-300 uppercase tracking-widest -mt-1">Template Studio</span>
              </div>
            </a>

            <div className="hidden md:flex flex-1 max-w-xl relative">
              <div className="relative w-full">
                <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-nahdi-300 text-sm"></i>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  placeholder="Search 200+ templates (e.g., Oudh, Dental Clinic, SaaS, Minimal)..."
                  className="w-full bg-nahdi-950/80 border border-nahdi-500/30 rounded-full py-2.5 pl-11 pr-24 text-sm text-white placeholder-nahdi-300/60 focus:outline-none focus:border-nahdi-400 focus:ring-2 focus:ring-nahdi-500/30 transition-all"
                />
                {searchQuery && (
                  <button onClick={() => handleSearch('')} className="absolute right-16 top-1/2 -translate-y-1/2 text-xs text-nahdi-300 hover:text-white">
                    Clear
                  </button>
                )}
                <span className="absolute right-3 top-1/2 -translate-y-1/2 bg-nahdi-800/80 text-nahdi-200 text-[11px] px-2.5 py-1 rounded-full border border-nahdi-500/30">
                  ⌘K
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <select value={activeCategory} onChange={(e) => selectCategory(e.target.value)} className="bg-nahdi-950/90 border border-nahdi-500/30 text-nahdi-200 text-xs font-semibold rounded-lg px-2.5 py-2 focus:outline-none focus:border-nahdi-400 cursor-pointer">
                <option value="all">All Industries (200)</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name} (25)</option>
                ))}
              </select>

              <button className="hidden sm:flex items-center gap-2 bg-nahdi-800/70 hover:bg-nahdi-700 text-nahdi-100 border border-nahdi-400/30 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all">
                <i className="fa-solid fa-sparkles text-pink-400"></i>
                <span>AI Generator</span>
              </button>

              <button className="relative p-2.5 rounded-xl bg-nahdi-950/80 border border-nahdi-500/30 text-nahdi-200 hover:text-white hover:border-nahdi-400 transition-all">
                <i className="fa-regular fa-heart"></i>
              </button>

              <button className="relative flex items-center gap-2 px-3.5 py-2.5 rounded-xl nahdi-gradient text-white font-semibold text-xs shadow-lg shadow-nahdi-600/30 hover:opacity-95 transition-all">
                <i className="fa-solid fa-bag-shopping"></i>
                <span className="hidden sm:inline">Cart</span>
                <span className="bg-white text-nahdi-900 text-[11px] font-extrabold px-1.5 py-0.2 rounded-full">0</span>
              </button>
            </div>
          </div>

          <div className="md:hidden pb-3">
            <div className="relative w-full">
              <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-nahdi-300 text-xs"></i>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search templates across 8 industries..."
                className="w-full bg-nahdi-950/90 border border-nahdi-500/30 rounded-full py-2 pl-9 pr-4 text-xs text-white placeholder-nahdi-300/60 focus:outline-none focus:border-nahdi-400"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-nahdi-500/15 bg-nahdi-950/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 py-2.5 overflow-x-auto custom-scrollbar no-scrollbar">
              <button onClick={() => selectCategory('all')} className={`px-4 py-1.5 rounded-full text-xs font-bold shrink-0 transition-all ${activeCategory === 'all' ? 'nahdi-gradient text-white shadow-md' : 'bg-nahdi-900/60 text-nahdi-200 hover:text-white border border-nahdi-500/20'}`}>
                All Industries (200)
              </button>
              {categories.map(cat => (
                <button key={cat.id} onClick={() => selectCategory(cat.id)} className={`px-4 py-1.5 rounded-full text-xs font-semibold shrink-0 flex items-center gap-1.5 transition-all ${activeCategory === cat.id ? 'nahdi-gradient text-white shadow-md' : 'bg-nahdi-900/60 text-nahdi-200 hover:text-white border border-nahdi-500/20'}`}>
                  <i className={`fa-solid ${cat.icon} text-[11px]`}></i>
                  <span>{cat.name}</span>
                  <span className="opacity-70 text-[10px]">(25)</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        {/* Filter & Sorting Toolbar */}
        <div className="glass-panel rounded-2xl p-4 sm:p-5 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white">{activeCat?.full_name || 'All Industry Templates'}</h2>
              <span className="bg-nahdi-600/40 border border-nahdi-400/40 text-nahdi-200 text-xs font-bold px-3 py-0.5 rounded-full">{totalItems} Templates</span>
            </div>
            <p className="text-xs sm:text-sm text-nahdi-300 mt-1">{activeCat?.description || 'Showing 25 handcrafted templates per industry across all 8 verticals.'}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select value={stackFilter} onChange={(e) => { setStackFilter(e.target.value); setCurrentPage(1); }} className="bg-nahdi-950/90 border border-nahdi-500/30 text-nahdi-100 text-xs font-medium rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-nahdi-400">
              <option value="all">All Frameworks</option>
              <option value="HTML5 + Tailwind">HTML5 + Tailwind</option>
              <option value="React + Next.js">React + Next.js</option>
              <option value="Vue + Nuxt">Vue + Nuxt</option>
              <option value="Webflow / Framer">Webflow / Framer</option>
            </select>

            <select value={badgeFilter} onChange={(e) => { setBadgeFilter(e.target.value); setCurrentPage(1); }} className="bg-nahdi-950/90 border border-nahdi-500/30 text-nahdi-100 text-xs font-medium rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-nahdi-400">
              <option value="all">All Releases</option>
              <option value="Best Seller">Best Sellers</option>
              <option value="AI Powered">AI Powered</option>
              <option value="Hot">Trending / Hot</option>
              <option value="New">New Arrivals</option>
            </select>

            <select value={sortBy} onChange={(e) => { setSortBy(e.target.value); setCurrentPage(1); }} className="bg-nahdi-950/90 border border-nahdi-500/30 text-nahdi-100 text-xs font-medium rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-nahdi-400">
              <option value="featured">Sort: Featured</option>
              <option value="popular">Most Popular</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Industry Overview Grid (only when 'all' is active) */}
        {(activeCategory === 'all' && !searchQuery) && (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 mb-10">
            {categories.map(cat => (
              <button key={cat.id} onClick={() => selectCategory(cat.id)} className="glass-card rounded-2xl p-3.5 text-left group flex flex-col justify-between">
                <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${cat.accent} flex items-center justify-center text-white text-sm mb-3 group-hover:scale-110 transition-transform shadow-md`}>
                  <i className={`fa-solid ${cat.icon}`}></i>
                </div>
                <div>
                  <div className="font-display font-bold text-xs sm:text-sm text-white group-hover:text-nahdi-300 transition-colors">{cat.name}</div>
                  <div className="text-[11px] text-nahdi-400 font-medium mt-0.5">25 Templates →</div>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Templates Grid */}
        <div id="templatesGrid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {loading ? (
            Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="glass-card rounded-2xl overflow-hidden flex flex-col animate-pulse">
                <div className="h-48 bg-nahdi-800/50"></div>
                <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                  <div className="h-4 bg-nahdi-800/50 rounded w-3/4"></div>
                  <div className="h-4 bg-nahdi-800/50 rounded w-1/2"></div>
                  <div className="h-8 bg-nahdi-800/50 rounded"></div>
                </div>
              </div>
            ))
          ) : templates.length === 0 ? (
            <div className="col-span-full text-center py-20 glass-panel rounded-3xl">
              <div className="w-16 h-16 rounded-2xl bg-nahdi-800/60 text-nahdi-300 flex items-center justify-center mx-auto mb-4 text-2xl">
                <i className="fa-solid fa-magnifying-glass"></i>
              </div>
              <h3 className="font-display text-xl font-bold text-white">No matching templates found</h3>
              <p className="text-sm text-nahdi-300 mt-1 max-w-md mx-auto">Try adjusting your search keywords or resetting category and framework filters.</p>
              <button onClick={resetFilters} className="mt-5 px-6 py-2.5 rounded-xl nahdi-gradient text-white text-xs font-bold">Reset All Filters</button>
            </div>
          ) : (
            templates.map(tpl => (
              <TemplateCard key={tpl.id} template={tpl} badgeColors={badgeColors} />
            ))
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 glass-panel p-4 rounded-2xl">
            <span className="text-xs text-nahdi-300">Showing {Math.min((currentPage - 1) * itemsPerPage + 1, totalItems)}–{Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} templates</span>
            <div className="flex items-center gap-2">
              <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="w-8 h-8 rounded-lg text-xs font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-nahdi-900/80 text-nahdi-300 hover:text-white border border-nahdi-500/20">
                <i className="fa-solid fa-chevron-left"></i>
              </button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                let pageNum = i + 1
                if (totalPages > 5) {
                  if (currentPage <= 3) pageNum = i + 1
                  else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i
                  else pageNum = currentPage - 2 + i
                }
                return (
                  <button key={pageNum} onClick={() => setCurrentPage(pageNum)} className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${currentPage === pageNum ? 'nahdi-gradient text-white shadow-md' : 'bg-nahdi-900/80 text-nahdi-300 hover:text-white border border-nahdi-500/20'}`}>
                    {pageNum}
                  </button>
                )
              })}
              <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="w-8 h-8 rounded-lg text-xs font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-nahdi-900/80 text-nahdi-300 hover:text-white border border-nahdi-500/20">
                <i className="fa-solid fa-chevron-right"></i>
              </button>
            </div>
          </div>
        )}

        {/* All-Access Pass Banner */}
        <section className="mt-20 relative rounded-3xl overflow-hidden nahdi-gradient p-8 sm:p-12 shadow-2xl shadow-nahdi-700/40 border border-white/15">
          <div className="absolute right-0 top-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>
          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="max-w-2xl text-center lg:text-left">
              <span className="inline-block bg-black/30 text-white text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full mb-3">Unlimited Agency License</span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white">Get Instant Access to All 200+ Crafto AI Templates</h2>
              <p className="text-nahdi-100 text-sm sm:text-base mt-3">Stop buying single templates. Unlock every template across Perfumes, Beauty, Dental, Restaurants, Real Estate, Fitness, Fashion, and SaaS—plus future weekly drops.</p>
            </div>
            <div className="bg-nahdi-950/90 backdrop-blur-md border border-white/15 rounded-2xl p-6 text-center shrink-0 w-full sm:w-auto min-w-[270px]">
              <div className="text-xs text-nahdi-300 line-through">Regular Value $9,800+</div>
              <div className="font-display text-4xl font-extrabold text-white mt-1">$149<span className="text-sm font-normal text-nahdi-300">/year</span></div>
              <button className="mt-4 w-full py-3.5 px-6 rounded-xl bg-white text-nahdi-950 font-extrabold text-sm hover:bg-nahdi-100 transition-all shadow-lg">
                Unlock All-Access Pass
              </button>
              <div className="text-[11px] text-nahdi-300 mt-2.5"><i className="fa-solid fa-shield-check text-emerald-400 mr-1"></i> 14-day money-back guarantee</div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-nahdi-500/20 bg-nahdi-950/90 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-nahdi-500/15">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg nahdi-gradient flex items-center justify-center">
                  <i className="fa-solid fa-wand-magic-sparkles text-white text-sm"></i>
                </div>
                <span className="font-display font-bold text-xl text-white">Crafto<span className="text-nahdi-400">AI</span></span>
              </div>
              <p className="text-xs text-nahdi-300 mt-3 leading-relaxed">
                The premier royal-purple UI & front-end template marketplace engineered for high-converting digital storefronts and startups.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-white text-sm mb-3">Industries (Part 1)</h4>
              <ul className="space-y-2 text-xs text-nahdi-300">
                {categories.slice(0, 4).map(cat => (
                  <li key={cat.id}><button onClick={() => selectCategory(cat.id)} className="hover:text-white">{cat.full_name} (25)</button></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white text-sm mb-3">Industries (Part 2)</h4>
              <ul className="space-y-2 text-xs text-nahdi-300">
                {categories.slice(4).map(cat => (
                  <li key={cat.id}><button onClick={() => selectCategory(cat.id)} className="hover:text-white">{cat.full_name} (25)</button></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white text-sm mb-3">Commercial License</h4>
              <p className="text-xs text-nahdi-300 leading-relaxed">
                Every template includes clean production code, Figma source files, commercial client rights, and lifetime updates.
              </p>
            </div>
          </div>
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-nahdi-400">
            <p>© 2026 Crafto AI Marketplace. Crafted in Royal Nahdi Purple.</p>
            <div className="flex items-center gap-4 mt-3 sm:mt-0">
              <span>Figma Ready</span>
              <span>•</span>
              <span>Tailwind CSS v4</span>
              <span>•</span>
              <span>React 19</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

function TemplateCard({ template, badgeColors }: { template: Template; badgeColors: Record<string, string> }) {
  return (
    <div className="glass-card rounded-2xl overflow-hidden flex flex-col group">
      <div className={`relative h-48 bg-gradient-to-br ${template.accent} p-4 flex flex-col justify-between overflow-hidden`}>
        <div className="bg-nahdi-950/90 backdrop-blur-md rounded-xl border border-white/15 p-3 shadow-xl transform group-hover:scale-[1.03] transition-transform duration-300 flex-1 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-400"></span>
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            </div>
            <span className="text-[9px] font-bold uppercase tracking-wider text-nahdi-300">#{template.number} • {template.category_name}</span>
          </div>
          <div className="my-auto py-2">
            <div className="w-10 h-1.5 rounded-full bg-nahdi-400 mb-1.5"></div>
            <div className="font-display font-bold text-xs text-white line-clamp-1">{template.hero_headline}</div>
            <div className="mt-2 flex items-center gap-1.5">
              <span className="px-2 py-0.5 rounded bg-nahdi-600 text-[9px] text-white font-semibold">{template.hero_cta}</span>
              <span className="px-2 py-0.5 rounded bg-white/10 text-[9px] text-nahdi-200">{template.pages_count} Pages</span>
            </div>
          </div>
        </div>

        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          {template.badge && (
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider shadow-md ${badgeColors[template.badge] || 'bg-white text-nahdi-950'}`}>
              {template.badge}
            </span>
          )}
        </div>

        <button className="absolute top-3 right-3 w-8 h-8 rounded-full bg-nahdi-950/80 hover:bg-nahdi-900 border border-white/15 flex items-center justify-center text-xs transition-all text-white">
          <i className="fa-regular fa-heart"></i>
        </button>

        <div className="absolute inset-0 bg-nahdi-950/75 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2.5 p-4">
          <button className="px-4 py-2.5 rounded-xl bg-white text-nahdi-950 font-bold text-xs shadow-lg hover:bg-nahdi-100 transition-all flex items-center gap-1.5">
            <i className="fa-solid fa-eye"></i> Live Preview
          </button>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-[11px] text-nahdi-300 mb-1">
            <span className="flex items-center gap-1"><i className={`fa-solid ${template.icon} text-nahdi-400`}></i> {template.category_name}</span>
            <span className="flex items-center gap-1 text-amber-400 font-semibold"><i className="fa-solid fa-star text-[10px]"></i> {template.rating}</span>
          </div>
          <h3 className="font-display font-bold text-base text-white group-hover:text-nahdi-300 transition-colors line-clamp-1">{template.title}</h3>
          <p className="text-xs text-nahdi-300/80 mt-0.5 line-clamp-1">{template.subtitle}</p>
          <div className="mt-3 flex items-center gap-2">
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-nahdi-900/90 border border-nahdi-500/25 text-nahdi-200">{template.framework}</span>
            <span className="text-[10px] text-nahdi-400">{template.sales_count} sales</span>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-nahdi-500/20 flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] text-nahdi-400 block">License</span>
            <span className="font-display font-extrabold text-lg text-white">${template.price_usd}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button className="px-3 py-2 rounded-xl bg-nahdi-900/90 hover:bg-nahdi-800 text-nahdi-200 hover:text-white border border-nahdi-500/30 text-xs font-semibold transition-all">Preview</button>
            <button className="px-3.5 py-2 rounded-xl nahdi-gradient text-white text-xs font-bold shadow-md hover:opacity-95 transition-all flex items-center gap-1.5">
              <i className="fa-solid fa-cart-plus"></i> Buy
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}