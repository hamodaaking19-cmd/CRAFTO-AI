import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { JsonLd } from '@/components/JsonLd'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: {
    default: 'Crafto AI | Next-Gen Website Template Marketplace',
    template: '%s | Crafto AI',
  },
  description: 'Premium, conversion-engineered front-end templates crafted in our signature royal purple aesthetic. Built with clean HTML5, Tailwind CSS, and React—tailored for 8 booming industries.',
  keywords: ['website templates', 'HTML templates', 'React templates', 'Tailwind CSS', 'Next.js templates', 'Vue templates', 'Webflow templates', 'Framer templates', 'UI kits', 'landing pages'],
  authors: [{ name: 'Crafto AI' }],
  creator: 'Crafto AI',
  publisher: 'Crafto AI',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://crafto.ai',
    siteName: 'Crafto AI',
    title: 'Crafto AI | Next-Gen Website Template Marketplace',
    description: 'Premium, conversion-engineered front-end templates crafted in our signature royal purple aesthetic.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Crafto AI Marketplace',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Crafto AI | Next-Gen Website Template Marketplace',
    description: 'Premium, conversion-engineered front-end templates crafted in our signature royal purple aesthetic.',
    images: ['/og-image.png'],
  },
  verification: {
    google: 'google-site-verification-code',
  },
}

export const viewport: Viewport = {
  themeColor: '#16072B',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} dark`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://cdn.tailwindcss.com" />
        <link rel="dns-prefetch" href="https://cdnjs.cloudflare.com" />
        <JsonLd />
      </head>
      <body className="bg-nahdi-950 text-white min-h-screen flex flex-col selection:bg-nahdi-500 selection:text-white">
        {children}
      </body>
    </html>
  )
}