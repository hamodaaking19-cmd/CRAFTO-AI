import { createClient } from '@/lib/supabase-server'
import { stripe, convertUSDtoCurrency, getStripeCurrency } from '@/lib/stripe'
import { NextRequest, NextResponse } from 'next/server'
import type { Stripe } from 'stripe'
import { generateLicenseKey } from '@/lib/utils'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    const body = await request.json()
    const { items, currency = 'USD', successUrl, cancelUrl } = body

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'No items provided' }, { status: 400 })
    }

    // Validate items and calculate totals
    let totalUsd = 0
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = []
    const templateIds: string[] = []

    for (const item of items) {
      const { data: template, error } = await supabase
        .from('templates')
        .select('id, title, price_usd')
        .eq('id', item.templateId)
        .eq('is_active', true)
        .single()

      if (error || !template) {
        return NextResponse.json({ error: `Template ${item.templateId} not found` }, { status: 404 })
      }

      // Check if user already owns this template
      if (template.id !== 'all-access-pass') {
        const { data: existingOrder } = await supabase
          .from('order_items')
          .select('id, orders!inner(user_id, status)')
          .eq('template_id', template.id)
          .eq('orders.user_id', user.id)
          .eq('orders.status', 'completed')
          .single()

        if (existingOrder) {
          return NextResponse.json({ error: `You already own "${template.title}"` }, { status: 400 })
        }
      }

      totalUsd += template.price_usd
      templateIds.push(template.id)

      lineItems.push({
        price_data: {
          currency: getStripeCurrency(currency),
          product_data: {
            name: template.title,
            description: `${template.id === 'all-access-pass' ? 'Unlimited License' : 'Single Template License'} — ${template.id === 'all-access-pass' ? 'All 200+ Templates' : 'Commercial Use'}`,
            metadata: {
              template_id: template.id,
            },
          },
          unit_amount: convertUSDtoCurrency(template.price_usd, currency),
        },
        quantity: 1,
      })
    }

    // Create order record first
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        currency,
        amount_usd: totalUsd,
        amount_local: convertUSDtoCurrency(totalUsd, currency) / 100,
        status: 'pending',
        license_keys: {},
      })
      .select()
      .single()

    if (orderError || !order) {
      console.error('Order creation error:', orderError)
      return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
    }

    // Generate license keys for each template
    const licenseKeys: Record<string, string> = {}
    for (const templateId of templateIds) {
      licenseKeys[templateId] = generateLicenseKey()
    }

    // Update order with license keys
    await supabase
      .from('orders')
      .update({ license_keys: licenseKeys })
      .eq('id', order.id)

    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      line_items: lineItems,
      mode: 'payment',
      success_url: successUrl || `${process.env.NEXT_PUBLIC_APP_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl || `${process.env.NEXT_PUBLIC_APP_URL}/checkout/cancel`,
      client_reference_id: order.id,
      customer_email: user.email,
      metadata: {
        order_id: order.id,
        user_id: user.id,
        template_ids: templateIds.join(','),
      },
      allow_promotion_codes: true,
      billing_address_collection: 'required',
      phone_number_collection: {
        enabled: true,
      },
    })

    // Update order with Stripe session ID
    await supabase
      .from('orders')
      .update({ stripe_session_id: session.id })
      .eq('id', order.id)

    return NextResponse.json({ sessionId: session.id, url: session.url })
  } catch (error) {
    console.error('Checkout API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}