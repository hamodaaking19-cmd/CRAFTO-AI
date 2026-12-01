export type UserRole = 'user' | 'admin' | 'agency'
export type LicenseType = 'single' | 'agency' | 'all_access'
export type OrderStatus = 'pending' | 'completed' | 'failed' | 'refunded'
export type TemplateFramework = 'HTML5 + Tailwind' | 'React + Next.js' | 'Vue + Nuxt' | 'Webflow / Framer'
export type TemplateBadge = 'Best Seller' | 'AI Powered' | 'Hot' | 'New'

export interface User {
  id: string
  email: string
  full_name: string | null
  avatar_url: string | null
  role: UserRole
  license_type: LicenseType
  created_at: string
  updated_at: string
}

export interface Template {
  id: string
  number: number
  title: string
  subtitle: string
  category_id: string
  category_name: string
  category_full_name: string
  icon: string
  accent: string
  framework: TemplateFramework
  badge: TemplateBadge | null
  price_usd: number
  sales_count: number
  rating: number
  pages_count: number
  hero_headline: string
  hero_cta: string
  preview_images: string[]
  source_files_url: string | null
  figma_url: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Order {
  id: string
  user_id: string
  stripe_session_id: string | null
  stripe_payment_intent_id: string | null
  currency: string
  amount_usd: number
  amount_local: number
  status: OrderStatus
  license_keys: Record<string, string>
  created_at: string
  updated_at: string
}

export interface OrderItem {
  id: string
  order_id: string
  template_id: string
  price_usd: number
  license_key: string
  created_at: string
}

export interface Customization {
  id: string
  user_id: string
  template_id: string
  prompt: string
  ai_response: string | null
  generated_files: Record<string, string> | null
  status: 'pending' | 'processing' | 'completed' | 'failed'
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  name: string
  full_name: string
  icon: string
  accent: string
  description: string
  template_count: number
}