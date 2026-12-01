import { NextResponse } from 'next/server'

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

  const robots = `User-agent: *
Allow: /

# Sitemap
Sitemap: ${baseUrl}/sitemap.xml

# Disallow private/admin areas
Disallow: /api/
Disallow: /checkout/
Disallow: /dashboard/
Disallow: /account/
Disallow: /settings/
Disallow: /_next/
Disallow: /*.json$

# Crawl-delay for polite crawling
Crawl-delay: 10`

  return new NextResponse(robots, {
    headers: {
      'Content-Type': 'text/plain',
      'Cache-Control': 'public, max-age=86400, s-maxage=86400',
    },
  })
}