'use client'

import { useState, useEffect } from 'react'
import { notFound } from 'next/navigation'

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
  preview_images: string[]
  source_files_url: string | null
  figma_url: string | null
  canDownload: boolean
  licenseKey: string | null
}

export default function TemplateDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const [template, setTemplate] = useState<Template | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'overview' | 'features' | 'specs'>('overview')

  useEffect(() => {
    fetchTemplate()
  }, [])

  const fetchTemplate = async () => {
    try {
      const resolvedParams = await params
      const response = await fetch(`/api/templates/${resolvedParams.id}`)
      const data = await response.json()
      if (data.template) {
        setTemplate(data.template)
      } else {
        notFound()
      }
    } catch (error) {
      console.error('Failed to fetch template:', error)
      notFound()
    } finally {
      setLoading(false)
    }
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

  if (!template) return null

  const badgeColors: Record<string, string> = {
    'Best Seller': 'bg-amber-400 text-nahdi-950',
    'AI Powered': 'bg-emerald-400 text-nahdi-950',
    'Hot': 'bg-rose-500 text-white',
    'New': 'bg-white text-nahdi-950',
  }

  return (
    <div className="min-h-screen bg-grid-pattern flex flex-col selection:bg-nahdi-500 selection:text-white">
      {/* Header */}
      <header className="sticky top-0 z-40 glass-panel border-b border-nahdi-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 gap-4">
            <a href="/" className="flex items-center gap-3 shrink-0 group">
              <div className="w-10 h-10 rounded-xl nahdi-gradient flex items-center justify-center shadow-lg shadow-nahdi-600/40 group-hover:scale-105 transition-transform">
                <i className="fa-solid fa-wand-magic-sparkles text-white text-lg"></i>
              </div>
              <div>
                <span className="font-display font-bold text-2xl tracking-tight text-white">Crafto<span className="text-nahdi-400">AI</span></span>
              </div>
            </a>

            <div className="flex items-center gap-2 sm:gap-3">
              <a href="/marketplace" className="btn-ghost">← Back to Marketplace</a>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Template Hero */}
        <div className={`relative rounded-3xl overflow-hidden bg-gradient-to-br ${template.accent} p-8 sm:p-12 mb-12`}>
          <div className="relative z-10 max-w-4xl">
            <div className="flex items-center gap-3 mb-4">
              <span className="px-3 py-1 rounded-full bg-black/30 text-[11px] font-bold uppercase tracking-wider">{template.category_full_name}</span>
              {template.badge && (
                <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${badgeColors[template.badge]}`}>
                  {template.badge}
                </span>
              )}
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-4">{template.title}</h1>
            <p className="text-nahdi-100 text-base sm:text-lg mb-6 max-w-2xl">{template.subtitle}</p>
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-3 text-nahdi-200">
                <span className="flex items-center gap-1"><i className="fa-solid fa-star text-amber-400"></i> {template.rating}</span>
                <span className="flex items-center gap-1"><i className="fa-solid fa-users text-emerald-400"></i> {template.sales_count}+ sales</span>
                <span className="flex items-center gap-1"><i className="fa-solid fa-file-lines text-nahdi-400"></i> {template.pages_count} Pages</span>
              </div>
              <span className="px-3 py-1.5 rounded-full bg-nahdi-900/50 text-[11px] font-medium text-nahdi-200 border border-nahdi-500/30">{template.framework}</span>
            </div>
          </div>
        </div>

        {/* Price & Actions */}
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-8 mb-12">
          <div className="lg:w-2/3">
            {/* Tabs */}
            <div className="glass-panel rounded-2xl p-6">
              <div className="flex gap-4 border-b border-nahdi-500/20 mb-6">
                {(['overview', 'features', 'specs'] as const).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`pb-4 font-semibold text-sm transition-all ${activeTab === tab ? 'text-white border-b-2 border-nahdi-400' : 'text-nahdi-400 hover:text-white'}`}
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                ))}
              </div>

              {activeTab === 'overview' && (
                <div className="space-y-6 text-nahdi-200">
                  <div>
                    <h3 className="font-display text-xl font-bold text-white mb-3">What's Included</h3>
                    <ul className="space-y-2">
                      {[
                        `${template.pages_count} Pre-built Pages`,
                        'Fully Responsive (Mobile, Tablet, Desktop)',
                        'Clean, Modular, SEO-Ready Code',
                        'Tailwind CSS Design System',
                        'Figma Design Files Included',
                        'Commercial License for Client Projects',
                        'Lifetime Free Updates',
                        'Documentation & Setup Guide',
                      ].map(item => (
                        <li key={item} className="flex items-center gap-3">
                          <i className="fa-solid fa-check text-emerald-400"></i>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold text-white mb-3">Perfect For</h3>
                    <p className="text-nahdi-300">{template.hero_headline}</p>
                  </div>
                </div>
              )}

              {activeTab === 'features' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { icon: 'fa-bolt', title: 'Instant Conversion Funnel', desc: `Optimized checkout & booking flows built specifically for ${template.category_name}.` },
                    { icon: 'fa-mobile-screen', title: '100% Mobile First', desc: 'Flawless touch gestures and ultra-fast loading across iOS & Android.' },
                    { icon: 'fa-code', title: `${template.framework}`, desc: 'Clean, modular, SEO-ready code with full Figma design tokens included.' },
                    { icon: 'fa-palette', title: 'Royal Purple Design System', desc: 'Consistent Nahdi color palette, typography, and glass morphism effects.' },
                    { icon: 'fa-rocket', title: 'Performance Optimized', desc: '99/100 Lighthouse score with lazy loading, code splitting, and caching.' },
                    { icon: 'fa-shield', title: 'Secure & Accessible', desc: 'WCAG 2.1 AA compliant with proper ARIA labels and semantic HTML.' },
                  ].map((feature, i) => (
                    <div key={i} className="p-5 rounded-2xl bg-nahdi-900/50 border border-nahdi-500/20">
                      <i className={`fa-solid ${feature.icon} text-nahdi-400 text-lg mb-2`}></i>
                      <h4 className="font-bold text-sm mb-1">{feature.title}</h4>
                      <p className="text-xs text-nahdi-300">{feature.desc}</p>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'specs' && (
                <div className="space-y-4">
                  {[
                    ['Framework', template.framework],
                    ['Category', template.category_full_name],
                    ['Pages', `${template.pages_count} Pages`],
                    ['Sales', `${template.sales_count}+`],
                    ['Rating', `${template.rating}/5.0`],
                    ['License', 'Commercial (Unlimited Clients)'],
                    ['Updates', 'Lifetime Free Updates'],
                    ['Support', 'Documentation + Community'],
                    ['Files Included', 'HTML/CSS/JS, React/Vue Components, Figma'],
                    ['Responsive', 'Mobile, Tablet, Desktop'],
                    ['Browser Support', 'Chrome, Firefox, Safari, Edge (Latest 2)'],
                    ['RTL Support', 'Full RTL Support for Arabic/Hebrew'],
                  ].map(([label, value], i) => (
                    <div key={i} className="flex items-center justify-between py-3 border-b border-nahdi-500/10">
                      <span className="text-nahdi-300">{label}</span>
                      <span className="font-semibold text-white">{value}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Purchase Sidebar */}
          <div className="lg:w-1/3">
            <div className="glass-panel rounded-2xl p-6 sticky top-24">
              <div className="text-center mb-6">
                <span className="font-display text-4xl font-extrabold text-white">${template.price_usd}</span>
                <span className="text-nahdi-300 ml-1">One-time payment</span>
              </div>
              <ul className="space-y-3 mb-6 text-sm text-nahdi-200">
                {[
                  'Lifetime access to template',
                  'All future updates included',
                  'Figma source files',
                  'Commercial license',
                  'Documentation & setup guide',
                  'Priority email support',
                ].map(item => (
                  <li key={item} className="flex items-center gap-3">
                    <i className="fa-solid fa-check text-emerald-400"></i>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <button className="w-full py-3.5 rounded-xl nahdi-gradient text-white font-bold text-sm shadow-lg hover:opacity-95 transition-all flex items-center justify-center gap-2">
                <i className="fa-solid fa-cart-plus"></i>
                <span>Add to Cart - ${template.price_usd}</span>
              </button>
              <p className="text-center text-[11px] text-nahdi-400 mt-4"><i className="fa-solid fa-shield-check text-emerald-400 mr-1"></i> 14-day money-back guarantee</p>
              {template.canDownload && template.licenseKey && (
                <div className="mt-6 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl">
                  <p className="text-emerald-400 text-sm font-semibold mb-2">Already Purchased!</p>
                  <p className="text-xs text-nahdi-300">License Key: <code className="bg-nahdi-900 px-1.5 py-0.5 rounded text-emerald-300">{template.licenseKey}</code></p>
                  <button className="mt-3 w-full py-2 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 text-sm font-semibold">Download Template</button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related Templates */}
        <section>
          <h2 className="font-display text-2xl font-bold text-white mb-6">You Might Also Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="glass-card rounded-2xl overflow-hidden flex flex-col group">
                <div className={`relative h-40 bg-gradient-to-br ${template.accent} p-3`}></div>
                <div className="p-4">
                  <h3 className="font-display font-bold text-sm text-white">Related Template {i + 1}</h3>
                  <p className="text-xs text-nahdi-300 mt-1">{template.category_name} • ${template.price_usd + i * 10}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-nahdi-500/20 bg-nahdi-950/90 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-nahdi-400">
          <p>© 2026 Crafto AI Marketplace. Crafted in Royal Nahdi Purple.</p>
        </div>
      </footer>
    </div>
  )
}