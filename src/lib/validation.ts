import { z } from 'zod'

// Checkout validation
export const checkoutSchema = z.object({
  items: z.array(z.object({
    templateId: z.string().min(1),
    quantity: z.number().int().positive().default(1),
  })).min(1).max(10),
  currency: z.enum(['USD', 'SAR', 'AED', 'JOD', 'EUR']).default('USD'),
  successUrl: z.string().url().optional(),
  cancelUrl: z.string().url().optional(),
})

// Customization validation
export const customizationSchema = z.object({
  templateId: z.string().min(1),
  prompt: z.string().min(10).max(5000),
})

// Search/query validation
export const templateQuerySchema = z.object({
  category: z.string().optional(),
  framework: z.string().optional(),
  badge: z.string().optional(),
  search: z.string().max(200).optional(),
  sort: z.enum(['featured', 'popular', 'price-low', 'price-high']).default('featured'),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(24),
})

// Profile update validation
export const profileUpdateSchema = z.object({
  full_name: z.string().max(100).optional(),
  avatar_url: z.string().url().optional(),
})

// Validation helper
export function validateRequest<T>(schema: z.ZodSchema<T>, data: unknown): { success: true; data: T } | { success: false; errors: z.ZodError } {
  const result = schema.safeParse(data)
  if (result.success) {
    return { success: true, data: result.data }
  }
  return { success: false, errors: result.error }
}

// Sanitize HTML to prevent XSS
export function sanitizeHtml(input: string): string {
  return input
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"')
    .replace(/'/g, '\\\'')
    .replace(/\//g, '&#x2F;')
}

// Validate and sanitize file paths
export function sanitizeFilePath(path: string): string {
  return path
    .replace(/\.\./g, '')
    .replace(/[<>:"|?*]/g, '')
    .replace(/^\//, '')
}