import { createClient } from '@/lib/supabase-server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const { id } = await params

    const { data: template, error } = await supabase
      .from('templates')
      .select('*')
      .eq('id', id)
      .eq('is_active', true)
      .single()

    if (error || !template) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 })
    }

    // Check if user owns this template (for download access)
    const { data: { user } } = await supabase.auth.getUser()
    let canDownload = false
    let licenseKey = null

    if (user) {
      // Check if user has all-access pass
      const { data: allAccessOrder } = await supabase
        .from('orders')
        .select('id')
        .eq('user_id', user.id)
        .eq('status', 'completed')
        .limit(1)

      if (allAccessOrder && allAccessOrder.length > 0) {
        const { data: allAccessItem } = await supabase
          .from('order_items')
          .select('license_key')
          .eq('order_id', allAccessOrder[0].id)
          .eq('template_id', 'all-access-pass')
          .single()

        if (allAccessItem) {
          canDownload = true
          licenseKey = allAccessItem.license_key
        }
      }

      // Check if user owns this specific template
      if (!canDownload) {
        const { data: orderItem } = await supabase
          .from('order_items')
          .select('license_key, orders!inner(user_id, status)')
          .eq('template_id', id)
          .eq('orders.user_id', user.id)
          .eq('orders.status', 'completed')
          .single()

        if (orderItem) {
          canDownload = true
          licenseKey = orderItem.license_key
        }
      }
    }

    return NextResponse.json({
      template,
      canDownload,
      licenseKey,
    })
  } catch (error) {
    console.error('Template fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}