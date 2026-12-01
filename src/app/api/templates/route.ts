import { createClient } from '@/lib/supabase-server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { searchParams } = new URL(request.url)

    const category = searchParams.get('category')
    const framework = searchParams.get('framework')
    const badge = searchParams.get('badge')
    const search = searchParams.get('search')
    const sort = searchParams.get('sort') || 'featured'
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '24')

    let query = supabase
      .from('templates')
      .select('*', { count: 'exact' })
      .eq('is_active', true)

    // Filter by category
    if (category && category !== 'all') {
      query = query.eq('category_id', category)
    }

    // Filter by framework
    if (framework && framework !== 'all') {
      query = query.eq('framework', framework)
    }

    // Filter by badge
    if (badge && badge !== 'all') {
      query = query.eq('badge', badge)
    }

    // Search
    if (search) {
      query = query.or(`title.ilike.%${search}%,subtitle.ilike.%${search}%,category_full_name.ilike.%${search}%,framework.ilike.%${search}%`)
    }

    // Sorting
    switch (sort) {
      case 'popular':
        query = query.order('sales_count', { ascending: false })
        break
      case 'price-low':
        query = query.order('price_usd', { ascending: true })
        break
      case 'price-high':
        query = query.order('price_usd', { ascending: false })
        break
      case 'featured':
      default:
        query = query.order('sales_count', { ascending: false }).order('rating', { ascending: false })
        break
    }

    // Pagination
    const from = (page - 1) * limit
    const to = from + limit - 1
    query = query.range(from, to)

    const { data: templates, error, count } = await query

    if (error) {
      console.error('Templates fetch error:', error)
      return NextResponse.json({ error: 'Failed to fetch templates' }, { status: 500 })
    }

    const totalPages = Math.ceil((count || 0) / limit)

    return NextResponse.json({
      templates: templates || [],
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: count || 0,
        itemsPerPage: limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    })
  } catch (error) {
    console.error('Templates API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}