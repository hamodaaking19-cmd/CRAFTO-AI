import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder', {
  apiVersion: '2026-11-18.endive',
  typescript: true,
})

export const CURRENCY_MAPPING: Record<string, string> = {
  USD: 'usd',
  SAR: 'sar',
  AED: 'aed',
  JOD: 'jod',
  EUR: 'eur',
}

export function convertUSDtoCurrency(usdAmount: number, currency: string): number {
  const rates: Record<string, number> = {
    USD: 1,
    SAR: 3.75,
    AED: 3.67,
    JOD: 0.71,
    EUR: 0.92,
  }
  const rate = rates[currency] || 1
  return Math.round(usdAmount * rate * 100)
}

export function getStripeCurrency(currency: string): string {
  return CURRENCY_MAPPING[currency] || 'usd'
}