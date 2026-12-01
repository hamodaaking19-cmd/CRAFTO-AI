import { createClient } from '@/lib/supabase-server'
import { stripe } from '@/lib/stripe'
import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const body = await request.text()
    const signature = request.headers.get('stripe-signature')

    if (!signature) {
      return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 })
    }

    let event: Stripe.Event

    try {
      event = stripe.webhooks.constructEvent(
        body,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET!
      )
    } catch (err) {
      console.error('Webhook signature verification failed:', err)
      return NextResponse.json({ error: 'Webhook signature verification failed' }, { status: 400 })
    }

    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        await handleCheckoutCompleted(supabase, session)
        break
      }
      case 'checkout.session.expired': {
        const session = event.data.object as Stripe.Checkout.Session
        await handleCheckoutExpired(supabase, session)
        break
      }
      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent
        await handlePaymentFailed(supabase, paymentIntent)
        break
      }
      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Webhook handler error:', error)
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 })
  }
}

async function handleCheckoutCompleted(
  supabase: Awaited<ReturnType<typeof createClient>>,
  session: Stripe.Checkout.Session
) {
  const orderId = session.metadata?.order_id
  const userId = session.metadata?.user_id
  const templateIds = session.metadata?.template_ids?.split(',') || []

  if (!orderId || !userId) {
    console.error('Missing metadata in session:', session.id)
    return
  }

  // Update order status
  await supabase
    .from('orders')
    .update({
      status: 'completed',
      stripe_payment_intent_id: session.payment_intent as string,
      updated_at: new Date().toISOString(),
    })
    .eq('id', orderId)

  // Get license keys from order
  const { data: order } = await supabase
    .from('orders')
    .select('license_keys')
    .eq('id', orderId)
    .single()

  const licenseKeys = order?.license_keys || {}

  // Create order items
  const orderItems = templateIds.map((templateId) => ({
    order_id: orderId,
    template_id: templateId,
    price_usd: licenseKeys[templateId] ? 0 : 0, // We'll get actual price from template
    license_key: licenseKeys[templateId] || `CRAFTO-${orderId.slice(0, 8).toUpperCase()}-${templateId}`,
  }))

  // Fetch actual prices
  for (const item of orderItems) {
    const { data: template } = await supabase
      .from('templates')
      .select('price_usd')
      .eq('id', item.template_id)
      .single()
    if (template) {
      item.price_usd = template.price_usd
    }
  }

  await supabase.from('order_items').insert(orderItems)

  // Update template sales count
  for (const templateId of templateIds) {
    await supabase.rpc('increment_template_sales', { template_id: templateId })
  }

  console.log(`Order ${orderId} completed for user ${userId}`)
}

async function handleCheckoutExpired(
  supabase: Awaited<ReturnType<typeof createClient>>,
  session: Stripe.Checkout.Session
) {
  const orderId = session.metadata?.order_id

  if (!orderId) return

  await supabase
    .from('orders')
    .update({
      status: 'failed',
      updated_at: new Date().toISOString(),
    })
    .eq('id', orderId)

  console.log(`Order ${orderId} expired`)
}

async function handlePaymentFailed(
  supabase: Awaited<ReturnType<typeof createClient>>,
  paymentIntent: Stripe.PaymentIntent
) {
  const orderId = paymentIntent.metadata?.order_id

  if (!orderId) return

  await supabase
    .from('orders')
    .update({
      status: 'failed',
      updated_at: new Date().toISOString(),
    })
    .eq('id', orderId)

  console.log(`Payment failed for order ${orderId}`)
}