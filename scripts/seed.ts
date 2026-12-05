import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase environment variables!');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const templates = [
  { title: "Perfume House Pro", category_id: "perfumes", framework: "HTML5 + Tailwind", price_usd: 49, hero_headline: "Luxury Fragrance Storefront", hero_cta: "Buy Now", pages_count: 5 },
  { title: "Niche Scent Lab", category_id: "perfumes", framework: "React + Next.js", price_usd: 69, hero_headline: "Artisanal Perfume Shop", hero_cta: "Explore", pages_count: 8 },
  { title: "Organic Glow Beauty", category_id: "beauty", framework: "HTML5 + Tailwind", price_usd: 39, hero_headline: "Natural Skincare Essentials", hero_cta: "Shop Now", pages_count: 6 },
  { title: "Luxe Cosmetic Hub", category_id: "beauty", framework: "React + Next.js", price_usd: 59, hero_headline: "Professional Beauty Products", hero_cta: "Discover", pages_count: 10 },
  { title: "Bright Smile Dental", category_id: "dental", framework: "HTML5 + Tailwind", price_usd: 49, hero_headline: "Modern Dental Clinic", hero_cta: "Book Appt", pages_count: 5 },
  { title: "Advanced Ortho Care", category_id: "dental", framework: "Webflow / Framer", price_usd: 79, hero_headline: "Premium Orthodontic Services", hero_cta: "Schedule", pages_count: 7 },
  { title: "Urban Bistro Menu", category_id: "restaurants", framework: "HTML5 + Tailwind", price_usd: 29, hero_headline: "Gourmet Restaurant Menu", hero_cta: "Order Now", pages_count: 3 },
  { title: "Fine Dining Booking", category_id: "restaurants", framework: "React + Next.js", price_usd: 89, hero_headline: "Upscale Dining Experience", hero_cta: "Reserve", pages_count: 8 },
  { title: "Luxury Villa Showcase", category_id: "realestate", framework: "HTML5 + Tailwind", price_usd: 99, hero_headline: "Premium Property Portal", hero_cta: "View Villa", pages_count: 10 },
  { title: "Urban Apartment Finder", category_id: "realestate", framework: "React + Next.js", price_usd: 59, hero_headline: "Modern Real Estate Listings", hero_cta: "Browse", pages_count: 6 },
  { title: "Power Gym Funnel", category_id: "fitness", framework: "HTML5 + Tailwind", price_usd: 39, hero_headline: "High Energy Gym Membership", hero_cta: "Join Now", pages_count: 4 },
  { title: "Yoga Wellness Studio", category_id: "fitness", framework: "Vue + Nuxt", price_usd: 49, hero_headline: "Peaceful Yoga Sanctuary", hero_cta: "Book Class", pages_count: 5 },
  { title: "Streetwear Drop", category_id: "fashion", framework: "HTML5 + Tailwind", price_usd: 49, hero_headline: "Exclusive Streetwear Drop", hero_cta: "Shop Now", pages_count: 3 },
  { title: "Abaya Boutique Luxe", category_id: "fashion", framework: "React + Next.js", price_usd: 69, hero_headline: "Modest Luxury Fashion", hero_cta: "View Collection", pages_count: 7 },
  { title: "AI SaaS Landing", category_id: "startups", framework: "React + Next.js", price_usd: 129, hero_headline: "Future-Ready AI Tool", hero_cta: "Get Started", pages_count: 12 },
  { title: "Fintech App Funnel", category_id: "startups", framework: "HTML5 + Tailwind", price_usd: 89, hero_headline: "Modern Financial Services", hero_cta: "Learn More", pages_count: 6 },
  { title: "Royal Oudh Boutique", category_id: "perfumes", framework: "React + Next.js", price_usd: 79, hero_headline: "The Royal Oudh Collection", hero_cta: "Shop", pages_count: 8 },
  { title: "Skincare Science", category_id: "beauty", framework: "React + Next.js", price_usd: 69, hero_headline: "Dermatological Beauty Tech", hero_cta: "Buy", pages_count: 9 },
  { title: "Family Dental Care", category_id: "dental", framework: "HTML5 + Tailwind", price_usd: 45, hero_headline: "Compassionate Dental Care", hero_cta: "Book", pages_count: 5 },
  { title: "Quick Cafe Ordering", category_id: "restaurants", framework: "HTML5 + Tailwind", price_usd: 35, hero_headline: "Instant Cafe Pickup", hero_cta: "Order", pages_count: 4 },
  { title: "Commercial Office Park", category_id: "realestate", framework: "React + Next.js", price_usd: 149, hero_headline: "Prime Office Space", hero_cta: "Enquire", pages_count: 10 },
  { title: "Personal Trainer Pro", category_id: "fitness", framework: "HTML5 + Tailwind", price_usd: 55, hero_headline: "Pro Training Programs", hero_cta: "Join", pages_count: 6 },
  { title: "Minimalist Abaya Shop", category_id: "fashion", framework: "HTML5 + Tailwind", price_usd: 45, hero_headline: "Minimalist Abaya Style", hero_cta: "Buy", pages_count: 5 },
  { title: "Web3 Product Launch", category_id: "startups", framework: "React + Next.js", price_usd: 159, hero_headline: "Next-Gen Web3 Platform", hero_cta: "Join Waitlist", pages_count: 8 },
  { title: "Luxury Fragrance Set", category_id: "perfumes", framework: "Vue + Nuxt", price_usd: 89, hero_headline: "Curated Luxury Sets", hero_cta: "View", pages_count: 6 }
];

async function seed() {
  console.log('Seeding 25 templates into Supabase...');
  const { data, error } = await supabase.from('templates').insert(templates);
  if (error) {
    console.error('Error seeding templates:', error);
  } else {
    console.log('Successfully seeded 25 templates!');
  }
}

seed();
