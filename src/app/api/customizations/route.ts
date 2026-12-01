import { createClient } from '@/lib/supabase-server'
import { openai, generateTemplateCustomization } from '@/lib/openai'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    const body = await request.json()
    const { templateId, prompt } = body

    if (!templateId || !prompt) {
      return NextResponse.json({ error: 'Template ID and prompt are required' }, { status: 400 })
    }

    // Verify user owns this template or has all-access
    const { data: template } = await supabase
      .from('templates')
      .select('id, category_name, framework, hero_headline, hero_cta, source_files_url')
      .eq('id', templateId)
      .eq('is_active', true)
      .single()

    if (!template) {
      return NextResponse.json({ error: 'Template not found' }, { status: 404 })
    }

    // Check ownership
    const { data: canAccess } = await supabase.rpc('can_user_download_template', {
      user_uuid: user.id,
      template_text: templateId,
    })

    if (!canAccess) {
      return NextResponse.json({ error: 'You must purchase this template before customizing' }, { status: 403 })
    }

    // Create customization record
    const { data: customization, error: customError } = await supabase
      .from('customizations')
      .insert({
        user_id: user.id,
        template_id: templateId,
        prompt,
        status: 'processing',
      })
      .select()
      .single()

    if (customError || !customization) {
      console.error('Customization creation error:', customError)
      return NextResponse.json({ error: 'Failed to create customization' }, { status: 500 })
    }

    // Fetch template source files (in production, download from storage)
    // For now, we'll generate a basic template structure based on the framework
    const templateCode = await getTemplateSourceCode(template)

    // Process with AI
    try {
      const modifiedFiles = await generateTemplateCustomization(
        templateCode,
        prompt,
        {
          category: template.category_name,
          framework: template.framework,
          heroHeadline: template.hero_headline,
          heroCta: template.hero_cta,
        }
      )

      // Save modified files to storage (in production)
      // For now, store in the customization record
      await supabase
        .from('customizations')
        .update({
          ai_response: 'Customization completed successfully',
          generated_files: modifiedFiles,
          status: 'completed',
          updated_at: new Date().toISOString(),
        })
        .eq('id', customization.id)

      return NextResponse.json({
        customization: {
          ...customization,
          generated_files: modifiedFiles,
          status: 'completed',
        },
      })
    } catch (aiError) {
      console.error('AI customization error:', aiError)

      await supabase
        .from('customizations')
        .update({
          ai_response: aiError instanceof Error ? aiError.message : 'AI processing failed',
          status: 'failed',
          updated_at: new Date().toISOString(),
        })
        .eq('id', customization.id)

      return NextResponse.json({ error: 'AI customization failed' }, { status: 500 })
    }
  } catch (error) {
    console.error('Customization API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const templateId = searchParams.get('templateId')

    let query = supabase
      .from('customizations')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (templateId) {
      query = query.eq('template_id', templateId)
    }

    const { data: customizations, error } = await query

    if (error) {
      console.error('Customizations fetch error:', error)
      return NextResponse.json({ error: 'Failed to fetch customizations' }, { status: 500 })
    }

    return NextResponse.json({ customizations: customizations || [] })
  } catch (error) {
    console.error('Customizations API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

async function getTemplateSourceCode(template: any): Promise<Record<string, string>> {
  // In production, download from Supabase Storage
  // For now, return a basic template structure based on framework
  const baseHtml = `<!DOCTYPE html>
<html lang="en" class="dark">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${template.hero_headline} | Crafto AI Template</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@600;700&display=swap" rel="stylesheet">
    <script>
        tailwind.config = {
            darkMode: 'class',
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['Plus Jakarta Sans', 'sans-serif'],
                        display: ['Space Grotesk', 'sans-serif'],
                    },
                    colors: {
                        nahdi: {
                            950: '#16072B',
                            900: '#2E1065',
                            800: '#4C1D95',
                            700: '#5B21B6',
                            600: '#6D28D9',
                            500: '#7C3AED',
                            400: '#8B5CF6',
                            300: '#A78BFA',
                            200: '#DDD6FE',
                            100: '#EDE9FE',
                        }
                    }
                }
            }
        }
    </script>
</head>
<body class="bg-nahdi-950 text-white">
    <header class="p-6 border-b border-nahdi-800">
        <div class="max-w-7xl mx-auto flex justify-between items-center">
            <h1 class="font-display text-2xl font-bold">Crafto<span class="text-nahdi-400">AI</span></h1>
            <a href="#" class="px-4 py-2 bg-nahdi-600 rounded-lg hover:bg-nahdi-500 transition">${template.hero_cta}</a>
        </div>
    </header>
    <main>
        <section class="max-w-7xl mx-auto px-6 py-20 text-center">
            <h2 class="font-display text-4xl md:text-6xl font-extrabold mb-6">${template.hero_headline}</h2>
            <p class="text-nahdi-300 text-lg mb-8 max-w-2xl mx-auto">Customizable ${template.category_name} template built with ${template.framework}.</p>
            <a href="#" class="inline-block px-8 py-4 bg-nahdi-600 rounded-xl font-bold hover:bg-nahdi-500 transition">${template.hero_cta}</a>
        </section>
    </main>
    <footer class="p-6 border-t border-nahdi-800 text-center text-nahdi-400">
        <p>&copy; 2026 Crafto AI. Built with ${template.framework}.</p>
    </footer>
</body>
</html>`

  if (template.framework === 'React + Next.js') {
    return {
      'app/page.tsx': `'use client'
import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen bg-nahdi-950 text-white">
      <header className="p-6 border-b border-nahdi-800">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="font-display text-2xl font-bold">Crafto<span className="text-nahdi-400">AI</span></h1>
          <Link href="#contact" className="px-4 py-2 bg-nahdi-600 rounded-lg hover:bg-nahdi-500 transition">
            ${template.hero_cta}
          </Link>
        </div>
      </header>
      <section className="max-w-7xl mx-auto px-6 py-20 text-center">
        <h2 className="font-display text-4xl md:text-6xl font-extrabold mb-6">
          ${template.hero_headline}
        </h2>
        <p className="text-nahdi-300 text-lg mb-8 max-w-2xl mx-auto">
          Customizable ${template.category_name} template built with ${template.framework}.
        </p>
        <Link href="#contact" className="inline-block px-8 py-4 bg-nahdi-600 rounded-xl font-bold hover:bg-nahdi-500 transition">
          ${template.hero_cta}
        </Link>
      </section>
      <footer className="p-6 border-t border-nahdi-800 text-center text-nahdi-400">
        <p>&copy; 2026 Crafto AI. Built with ${template.framework}.</p>
      </footer>
    </main>
  )
}`,
      'app/layout.tsx': `import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '${template.hero_headline} | Crafto AI Template',
  description: 'Customizable ${template.category_name} template',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-nahdi-950 text-white">{children}</body>
    </html>
  )
}`,
      'app/globals.css': `@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --nahdi-950: #16072B;
    --nahdi-900: #2E1065;
    --nahdi-800: #4C1D95;
    --nahdi-700: #5B21B6;
    --nahdi-600: #6D28D9;
    --nahdi-500: #7C3AED;
    --nahdi-400: #8B5CF6;
    --nahdi-300: #A78BFA;
    --nahdi-200: #DDD6FE;
    --nahdi-100: #EDE9FE;
  }
}

@layer utilities {
  .font-display { font-family: 'Space Grotesk', sans-serif; }
  .font-sans { font-family: 'Plus Jakarta Sans', sans-serif; }
}`,
      'tailwind.config.ts': `import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'sans-serif'],
        display: ['Space Grotesk', 'sans-serif'],
      },
      colors: {
        nahdi: {
          950: '#16072B',
          900: '#2E1065',
          800: '#4C1D95',
          700: '#5B21B6',
          600: '#6D28D9',
          500: '#7C3AED',
          400: '#8B5CF6',
          300: '#A78BFA',
          200: '#DDD6FE',
          100: '#EDE9FE',
        }
      }
    },
  },
  plugins: [],
}
export default config`,
      'package.json': JSON.stringify({
        name: 'crafto-template',
        version: '1.0.0',
        private: true,
        scripts: {
          dev: 'next dev',
          build: 'next build',
          start: 'next start',
        },
        dependencies: {
          next: '^14.2.0',
          react: '^18.3.0',
          'react-dom': '^18.3.0',
        },
        devDependencies: {
          '@types/node': '^20.0.0',
          '@types/react': '^18.3.0',
          '@types/react-dom': '^18.3.0',
          tailwindcss: '^3.4.0',
          typescript: '^5.0.0',
        },
      }, null, 2),
    }
  }

  // Default HTML5 + Tailwind template
  return {
    'index.html': baseHtml,
    'package.json': JSON.stringify({
      name: 'crafto-template',
      version: '1.0.0',
      private: true,
      scripts: {
        dev: 'npx tailwindcss -i ./input.css -o ./output.css --watch',
        build: 'npx tailwindcss -i ./input.css -o ./output.css --minify',
      },
      devDependencies: {
        tailwindcss: '^3.4.0',
      },
    }, null, 2),
    'input.css': `@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --nahdi-950: #16072B;
    --nahdi-900: #2E1065;
    --nahdi-800: #4C1D95;
    --nahdi-700: #5B21B6;
    --nahdi-600: #6D28D9;
    --nahdi-500: #7C3AED;
    --nahdi-400: #8B5CF6;
    --nahdi-300: #A78BFA;
    --nahdi-200: #DDD6FE;
    --nahdi-100: #EDE9FE;
  }
}

@layer utilities {
  .font-display { font-family: 'Space Grotesk', sans-serif; }
  .font-sans { font-family: 'Plus Jakarta Sans', sans-serif; }
}`,
    'tailwind.config.js': `/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./index.html'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'sans-serif'],
        display: ['Space Grotesk', 'sans-serif'],
      },
      colors: {
        nahdi: {
          950: '#16072B',
          900: '#2E1065',
          800: '#4C1D95',
          700: '#5B21B6',
          600: '#6D28D9',
          500: '#7C3AED',
          400: '#8B5CF6',
          300: '#A78BFA',
          200: '#DDD6FE',
          100: '#EDE9FE',
        }
      }
    },
  },
  plugins: [],
}`,
  }
}