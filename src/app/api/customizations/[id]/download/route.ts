import { createClient } from '@/lib/supabase-server'
import { NextRequest, NextResponse } from 'next/server'
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const cookieStore = await cookies()

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll()
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) =>
                cookieStore.set(name, value, options)
              )
            } catch {}
          },
        },
      }
    )

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    const { data: customization, error } = await supabase
      .from('customizations')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .eq('status', 'completed')
      .single()

    if (error || !customization) {
      return NextResponse.json({ error: 'Customization not found or not completed' }, { status: 404 })
    }

    if (!customization.generated_files) {
      return NextResponse.json({ error: 'No generated files available' }, { status: 404 })
    }

    // Return the generated files as a downloadable JSON
    // In production, create a ZIP file and serve from storage
    const files = customization.generated_files as Record<string, string>

    // Create a simple ZIP-like response (in production use a proper ZIP library)
    const zipContent = JSON.stringify(files, null, 2)

    return new NextResponse(zipContent, {
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="crafto-customization-${customization.template_id}-${id.slice(0,8)}.json"`,
      },
    })
  } catch (error) {
    console.error('Customization download error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}