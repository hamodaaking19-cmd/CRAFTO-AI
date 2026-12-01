import { createClient } from '@/lib/supabase-server'
import { NextRequest, NextResponse } from 'next/server'
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ templateId: string }> }
) {
  try {
    const { templateId } = await params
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

    // Check if user owns this template or has all-access
    const { data: canAccess } = await supabase.rpc('can_user_download_template', {
      user_uuid: user.id,
      template_text: templateId,
    })

    if (!canAccess) {
      return NextResponse.json({ error: 'You must purchase this template before downloading' }, { status: 403 })
    }

    // Get template info
    const { data: template } = await supabase
      .from('templates')
      .select('id, title, source_files_url, framework')
      .eq('id', templateId)
      .single()

    if (!template) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 })
    }

    // For all-access pass, redirect to a bundle download page
    if (templateId === 'all-access-pass') {
      return NextResponse.redirect(new URL('/download/all-access', request.url))
    }

    // In production, generate signed URL from Supabase Storage
    // For now, redirect to source files URL or generate a download
    if (template.source_files_url) {
      return NextResponse.redirect(template.source_files_url)
    }

    // If no source files URL, return template info for frontend to handle
    return NextResponse.json({
      template,
      message: 'Download link will be available soon. Please check your email for the source files.',
    })
  } catch (error) {
    console.error('Download API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}