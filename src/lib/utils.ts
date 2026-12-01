import { clsx, type ClassValue } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export const CURRENCIES = {
  USD: { symbol: '$', rate: 1, code: 'USD' },
  SAR: { symbol: 'SAR ', rate: 3.75, code: 'SAR' },
  AED: { symbol: 'AED ', rate: 3.67, code: 'AED' },
  JOD: { symbol: 'JOD ', rate: 0.71, code: 'JOD' },
  EUR: { symbol: '€', rate: 0.92, code: 'EUR' },
} as const

export type CurrencyCode = keyof typeof CURRENCIES

export function formatPrice(usdAmount: number, currency: CurrencyCode = 'USD'): string {
  const curr = CURRENCIES[currency]
  const converted = Math.round(usdAmount * curr.rate)
  return `${curr.symbol}${converted.toLocaleString()}`
}

export function formatPriceWithCode(usdAmount: number, currency: CurrencyCode = 'USD'): string {
  const curr = CURRENCIES[currency]
  const converted = Math.round(usdAmount * curr.rate)
  return `${converted.toLocaleString()} ${curr.code}`
}

export const FRAMEWORKS = [
  'HTML5 + Tailwind',
  'React + Next.js',
  'Vue + Nuxt',
  'Webflow / Framer',
] as const

export const BADGES = [
  'Best Seller',
  'AI Powered',
  'Hot',
  'New',
] as const

export const SORT_OPTIONS = [
  { value: 'featured', label: 'Sort: Featured' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
] as const

export function generateLicenseKey(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let key = 'CRAFTO-'
  for (let i = 0; i < 12; i++) {
    key += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return key
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}