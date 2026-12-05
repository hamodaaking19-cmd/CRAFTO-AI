import { createClient } from '@/lib/supabase-server'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const supabase = await createClient()
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

    // Get all active templates
    const { data: templates } = await supabase
      .from('templates')
      .select('id, category_id, updated_at')
      .eq('is_active', true)

    // Get all categories
    const { data: categories } = await supabase
      .from('categories')
      .select('id, updated_at')

    const staticPages = [
      { url: baseUrl, lastmod: new Date().toISOString(), changefreq: 'daily', priority: 1.0 },
      { url: `${baseUrl}/marketplace`, lastmod: new Date().toISOString(), changefreq: 'daily', priority: 0.9 },
      { url: `${baseUrl}/pricing`, lastmod: new Date().toISOString(), changefreq: 'weekly', priority: 0.8 },
      { url: `${baseUrl}/about`, lastmod: new Date().toISOString(), changefreq: 'monthly', priority: 0.6 },
      { url: `${baseUrl}/contact`, lastmod: new Date().toISOString(), changefreq: 'monthly', priority: 0.6 },
      { url: `${baseUrl}/login`, lastmod: new Date().toISOString(), changefreq: 'yearly', priority: 0.3 },
      { url: `${baseUrl}/signup`, lastmod: new Date().toISOString(), changefreq: 'yearly', priority: 0.3 },
    ]

    const categoryPages = (categories || []).map(cat => ({
      url: `${baseUrl}/marketplace?category=${cat.id}`,
      lastmod: cat.updated_at,
      changefreq: 'daily',
      priority: 0.8,
    }))

    const templatePages = (templates || []).map(tpl => ({
      url: `${baseUrl}/template/${tpl.id}`,
      lastmod: tpl.updated_at,
      changefreq: 'weekly',
      priority: 0.7,
    }))

    const allPages = [...staticPages, ...categoryPages, ...templatePages]

    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${allPages.map(page => `  <url>
    <loc>${page.url}</loc>
    <lastmod>${page.lastmod}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`).join('\n')}
</urlset>`

    return new NextResponse(sitemap, {
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, max-age=3600, s-maxage=86400',
      },
    })
  } catch (error) {
    console.error('Sitemap generation error:', error)
    return new NextResponse('Error generating sitemap', { status: 500 })
  }
}