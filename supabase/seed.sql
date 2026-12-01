-- ============================================
-- SEED DATA: CATEGORIES
-- ============================================
insert into public.categories (id, name, full_name, icon, accent, description, template_count) values
('perfumes', 'Perfumes', 'Perfumes & Luxury Fragrances', 'fa-spray-can-sparkles', 'from-purple-600 to-indigo-900', 'Opulent e-commerce storefronts for Oudh houses, niche perfumers, and fragrance boutiques.', 25),
('beauty', 'Beauty', 'Beauty, Cosmetics & Skincare', 'fa-spa', 'from-fuchsia-600 to-purple-900', 'High-converting D2C beauty stores, skincare routine builders, and aesthetic salon templates.', 25),
('dental', 'Dental', 'Dental Clinics & Healthcare', 'fa-tooth', 'from-violet-600 to-blue-900', 'Trust-building medical & dental clinic websites with instant appointment booking & smile galleries.', 25),
('restaurants', 'Restaurants', 'Restaurants, Cafes & Culinary', 'fa-utensils', 'from-purple-700 to-rose-900', 'Appetite-inducing digital menus, table reservation systems, and cloud-kitchen ordering platforms.', 25),
('realestate', 'Real Estate', 'Real Estate & Luxury Properties', 'fa-building', 'from-indigo-600 to-purple-950', 'Interactive property portals, luxury villa showcases, and off-plan real estate developer landing pages.', 25),
('fitness', 'Fitness', 'Fitness, Gyms & Wellness', 'fa-dumbbell', 'from-purple-600 to-pink-900', 'High-energy gym memberships, personal trainer funnels, yoga studios, and supplement stores.', 25),
('fashion', 'Fashion', 'Fashion, Apparel & Luxury Boutiques', 'fa-shirt', 'from-fuchsia-700 to-indigo-950', 'Editorial lookbooks, streetwear drops, modest luxury abaya boutiques, and high-fashion e-commerce.', 25),
('startups', 'Digital Startups', 'Digital Startups, AI & SaaS', 'fa-rocket', 'from-violet-600 to-purple-950', 'Conversion-focused SaaS landing pages, AI toolkits, fintech apps, and Web3 product launches.', 25)
on conflict (id) do update set
  name = excluded.name,
  full_name = excluded.full_name,
  icon = excluded.icon,
  accent = excluded.accent,
  description = excluded.description,
  template_count = excluded.template_count,
  updated_at = timezone('utc'::text, now());

-- ============================================
-- SEED DATA: 200 TEMPLATES (25 per category)
-- ============================================

-- Helper arrays for generation
-- We'll use a PL/pgSQL block to generate all 200 templates efficiently
do $$
declare
  cat record;
  prefixes text[];
  subtitles text[];
  frameworks text[] := array['HTML5 + Tailwind', 'React + Next.js', 'Vue + Nuxt', 'Webflow / Framer'];
  badges text[] := array['Best Seller', 'AI Powered', 'Hot', 'New', null, null];
  hero_headlines text[];
  hero_ctas text[];
  i integer;
  tpl_id text;
  framework_idx integer;
  badge_idx integer;
  base_price integer;
  sales_count integer;
  rating numeric;
  pages_count integer;
begin
  -- PERFUMES
  cat := (select * from public.categories where id = 'perfumes');
  prefixes := array['Oudh Royale', 'Sillage Noir', 'Velvet Musk', 'Amber Mystique', 'Elixir Velvet', 'Nectar Sultan', 'Aroma Luxe', 'Essence Nahdi', 'Iris & Gold', 'Saffron Mist', 'Aura Parfums', 'Mirage Scent', 'Pure Attar', 'Zaffran', 'Rose Damask', 'Cedar & Oud', 'Nocturne', 'Imperial Mist', 'Al-Ambra', 'Bakhoor Luxe', 'Crystal Vial', 'Opulent Scent', 'Mystic Notes', 'Sandalwood', 'Royal Elixir'];
  subtitles := array['Luxury Oudh E-Commerce', 'Niche Perfume Maison', 'Fragrance Discovery Quiz Store', 'Bespoke Attar Boutique', 'Subscription Scent Box'];
  hero_headlines := array['Discover Rare Arabian Oudh & French Perfumery'];
  hero_ctas := array['Explore Signature Scents'];

  for i in 1..25 loop
    tpl_id := 'tpl-' || (1 + i - 1);
    framework_idx := (i - 1) % 4 + 1;
    badge_idx := ((i - 1) * 3 + 0) % 6 + 1;
    base_price := 39 + ((i - 1) % 5) * 10;
    sales_count := 120 + ((i - 1) * 37 + 0 * 19) % 850;
    rating := (4.7 + ((i - 1) % 4) * 0.1)::numeric(2,1);
    pages_count := 6 + (i - 1) % 9;

    insert into public.templates (id, number, title, subtitle, category_id, category_name, category_full_name, icon, accent, framework, badge, price_usd, sales_count, rating, pages_count, hero_headline, hero_cta, preview_images, is_active) values
    (tpl_id, i, prefixes[i] || ' — ' || cat.name || ' UI', subtitles[((i - 1) % 5) + 1], cat.id, cat.name, cat.full_name, cat.icon, cat.accent, frameworks[framework_idx], badges[badge_idx], base_price, sales_count, rating, pages_count, hero_headlines[1], hero_ctas[1], '{}', true)
    on conflict (id) do update set
      title = excluded.title,
      subtitle = excluded.subtitle,
      framework = excluded.framework,
      badge = excluded.badge,
      price_usd = excluded.price_usd,
      sales_count = excluded.sales_count,
      rating = excluded.rating,
      pages_count = excluded.pages_count,
      updated_at = timezone('utc'::text, now());
  end loop;

  -- BEAUTY
  cat := (select * from public.categories where id = 'beauty');
  prefixes := array['GlowLab', 'Veloura Skin', 'Lumina Beauty', 'PurePetal', 'DermaSilk', 'Aura Cosmetics', 'Nectar Glow', 'K-Beauty Pro', 'Botanica Luxe', 'Radiant Serum', 'Silk & Clay', 'Velvet Lip', 'HydraMist', 'Satin Skin', 'Opaline', 'Bloom Beauty', 'Elixir Care', 'Crystal Dew', 'Youthful AI', 'Noor Cosmetics', 'Pure Elan', 'Glaze Skin', 'Miracle Drop', 'Aesthetic Spa', 'Luxe Vanity'];
  subtitles := array['D2C Skincare Flagship', 'AI Skin Routine Builder', 'Clean Cosmetics Store', 'Luxury MedSpa & Salon', 'Beauty Subscription Club'];
  hero_headlines := array['Clinical Botanical Skincare Powered by Science'];
  hero_ctas := array['Shop Best-Selling Serums'];

  for i in 1..25 loop
    tpl_id := 'tpl-' || (25 + i);
    framework_idx := (i - 1 + 1) % 4 + 1;
    badge_idx := ((i - 1) * 3 + 1) % 6 + 1;
    base_price := 39 + ((i - 1) % 5) * 10;
    sales_count := 120 + ((i - 1) * 37 + 1 * 19) % 850;
    rating := (4.7 + ((i - 1) % 4) * 0.1)::numeric(2,1);
    pages_count := 6 + (i - 1) % 9;

    insert into public.templates (id, number, title, subtitle, category_id, category_name, category_full_name, icon, accent, framework, badge, price_usd, sales_count, rating, pages_count, hero_headline, hero_cta, preview_images, is_active) values
    (tpl_id, i, prefixes[i] || ' — ' || cat.name || ' UI', subtitles[((i - 1) % 5) + 1], cat.id, cat.name, cat.full_name, cat.icon, cat.accent, frameworks[framework_idx], badges[badge_idx], base_price, sales_count, rating, pages_count, hero_headlines[1], hero_ctas[1], '{}', true)
    on conflict (id) do update set
      title = excluded.title,
      subtitle = excluded.subtitle,
      framework = excluded.framework,
      badge = excluded.badge,
      price_usd = excluded.price_usd,
      sales_count = excluded.sales_count,
      rating = excluded.rating,
      pages_count = excluded.pages_count,
      updated_at = timezone('utc'::text, now());
  end loop;

  -- DENTAL
  cat := (select * from public.categories where id = 'dental');
  prefixes := array['SmileCraft', 'PearlDental', 'AlignPro', 'Lumina Dental', 'NovaSmile', 'PureCare Clinic', 'Aura Orthodontics', 'WhitePearl', 'Elite Dental', 'DentaCare AI', 'BrightSmile', 'Zenith Dental', 'Veneer Studio', 'OrthoPlus', 'Crystal Smile', 'MedCare Dental', 'PrimeTooth', 'Harmony Dental', 'Royal Smile', 'Implant Center', 'ClearAlign', 'Oasis Dental', 'Apex Smiles', 'Modern Dentist', 'CarePlus'];
  subtitles := array['Cosmetic Dentistry Studio', '24/7 Booking Dental Clinic', 'Orthodontics & Invisalign Hub', 'Multi-Branch Dental Hospital', 'Pediatric Dental Care'];
  hero_headlines := array['Precision Cosmetic Dentistry & Painless Smile Design'];
  hero_ctas := array['Book Your Free Consultation'];

  for i in 1..25 loop
    tpl_id := 'tpl-' || (50 + i);
    framework_idx := (i - 1 + 2) % 4 + 1;
    badge_idx := ((i - 1) * 3 + 2) % 6 + 1;
    base_price := 39 + ((i - 1) % 5) * 10;
    sales_count := 120 + ((i - 1) * 37 + 2 * 19) % 850;
    rating := (4.7 + ((i - 1) % 4) * 0.1)::numeric(2,1);
    pages_count := 6 + (i - 1) % 9;

    insert into public.templates (id, number, title, subtitle, category_id, category_name, category_full_name, icon, accent, framework, badge, price_usd, sales_count, rating, pages_count, hero_headline, hero_cta, preview_images, is_active) values
    (tpl_id, i, prefixes[i] || ' — ' || cat.name || ' UI', subtitles[((i - 1) % 5) + 1], cat.id, cat.name, cat.full_name, cat.icon, cat.accent, frameworks[framework_idx], badges[badge_idx], base_price, sales_count, rating, pages_count, hero_headlines[1], hero_ctas[1], '{}', true)
    on conflict (id) do update set
      title = excluded.title,
      subtitle = excluded.subtitle,
      framework = excluded.framework,
      badge = excluded.badge,
      price_usd = excluded.price_usd,
      sales_count = excluded.sales_count,
      rating = excluded.rating,
      pages_count = excluded.pages_count,
      updated_at = timezone('utc'::text, now());
  end loop;

  -- RESTAURANTS
  cat := (select * from public.categories where id = 'restaurants');
  prefixes := array['Saffron Table', 'Le Purple Bistro', 'Oud & Ember', 'Velvet Lounge', 'Artisan Roasters', 'Mezze Royale', 'Steakhouse Prime', 'Sushi Zen', 'La Piazza', 'Nectar Cafe', 'Spice Route', 'Bistro 99', 'Truffle & Thyme', 'Urban Kitchen', 'Mirage Rooftop', 'Golden Fork', 'Sakura Dining', 'Casa Verde', 'Al-Diwan', 'Pastry Studio', 'Craft Burger', 'Midnight Diner', 'TasteLab', 'Gourmet Box', 'Royal Feast'];
  subtitles := array['Fine Dining & Table Booking', 'Specialty Coffee & Roastery', 'Interactive QR Menu & Delivery', 'Steakhouse & Lounge', 'Cloud Kitchen Ordering'];
  hero_headlines := array['An Unforgettable Culinary Journey in Every Dish'];
  hero_ctas := array['Reserve Your Table Tonight'];

  for i in 1..25 loop
    tpl_id := 'tpl-' || (75 + i);
    framework_idx := (i - 1 + 3) % 4 + 1;
    badge_idx := ((i - 1) * 3 + 3) % 6 + 1;
    base_price := 39 + ((i - 1) % 5) * 10;
    sales_count := 120 + ((i - 1) * 37 + 3 * 19) % 850;
    rating := (4.7 + ((i - 1) % 4) * 0.1)::numeric(2,1);
    pages_count := 6 + (i - 1) % 9;

    insert into public.templates (id, number, title, subtitle, category_id, category_name, category_full_name, icon, accent, framework, badge, price_usd, sales_count, rating, pages_count, hero_headline, hero_cta, preview_images, is_active) values
    (tpl_id, i, prefixes[i] || ' — ' || cat.name || ' UI', subtitles[((i - 1) % 5) + 1], cat.id, cat.name, cat.full_name, cat.icon, cat.accent, frameworks[framework_idx], badges[badge_idx], base_price, sales_count, rating, pages_count, hero_headlines[1], hero_ctas[1], '{}', true)
    on conflict (id) do update set
      title = excluded.title,
      subtitle = excluded.subtitle,
      framework = excluded.framework,
      badge = excluded.badge,
      price_usd = excluded.price_usd,
      sales_count = excluded.sales_count,
      rating = excluded.rating,
      pages_count = excluded.pages_count,
      updated_at = timezone('utc'::text, now());
  end loop;

  -- REAL ESTATE
  cat := (select * from public.categories where id = 'realestate');
  prefixes := array['Skyline Villas', 'Nahdi Estates', 'Apex Realty', 'Royal Heights', 'UrbanNest', 'Vanguard Prop', 'Prestige Homes', 'Horizon Towers', 'Aura Living', 'KeyStone Realty', 'Emerald Mansions', 'MetroLoft', 'Capital Land', 'Villa Vista', 'LuxeResidence', 'PrimeSquare', 'Archway Prop', 'Oasis Villas', 'Zenith Towers', 'Crown Realty', 'Golden Key', 'EstateFlow', 'ModernHabitat', 'Palace View', 'NexGen Realty'];
  subtitles := array['Luxury Villa Showcase', 'Interactive Map Property Portal', 'Off-Plan Tower Launch', 'Real Estate Agency CRM Web', 'Architectural Portfolio'];
  hero_headlines := array['Architectural Masterpieces & Exclusive Waterfront Villas'];
  hero_ctas := array['Browse Featured Properties'];

  for i in 1..25 loop
    tpl_id := 'tpl-' || (100 + i);
    framework_idx := (i - 1 + 0) % 4 + 1;
    badge_idx := ((i - 1) * 3 + 4) % 6 + 1;
    base_price := 39 + ((i - 1) % 5) * 10;
    sales_count := 120 + ((i - 1) * 37 + 4 * 19) % 850;
    rating := (4.7 + ((i - 1) % 4) * 0.1)::numeric(2,1);
    pages_count := 6 + (i - 1) % 9;

    insert into public.templates (id, number, title, subtitle, category_id, category_name, category_full_name, icon, accent, framework, badge, price_usd, sales_count, rating, pages_count, hero_headline, hero_cta, preview_images, is_active) values
    (tpl_id, i, prefixes[i] || ' — ' || cat.name || ' UI', subtitles[((i - 1) % 5) + 1], cat.id, cat.name, cat.full_name, cat.icon, cat.accent, frameworks[framework_idx], badges[badge_idx], base_price, sales_count, rating, pages_count, hero_headlines[1], hero_ctas[1], '{}', true)
    on conflict (id) do update set
      title = excluded.title,
      subtitle = excluded.subtitle,
      framework = excluded.framework,
      badge = excluded.badge,
      price_usd = excluded.price_usd,
      sales_count = excluded.sales_count,
      rating = excluded.rating,
      pages_count = excluded.pages_count,
      updated_at = timezone('utc'::text, now());
  end loop;

  -- FITNESS
  cat := (select * from public.categories where id = 'fitness');
  prefixes := array['PulseFit', 'IronNahdi', 'Volt Athletics', 'ZenFlow Yoga', 'Apex Gym', 'Titan Crossfit', 'Aura Pilates', 'Kinetic Club', 'HyperFit AI', 'CoreStrength', 'Elevate Studio', 'PowerHouse', 'FlexZone', 'Endurance Pro', 'Rhythm Cycle', 'Spartan Box', 'Vitality Club', 'PureMotion', 'ShredLab', 'Alpha Fitness', 'Balance Studio', 'Peak Performance', 'FitTrack Web', 'ignite Gym', 'Velocity Club'];
  subtitles := array['Boutique Fitness & HIIT Club', 'Personal Trainer Funnel', 'Yoga & Mindfulness Sanctuary', 'Gym Membership & Class Schedule', 'Sports Nutrition Store'];
  hero_headlines := array['Transform Your Body & Mind with Elite Coaching'];
  hero_ctas := array['Claim Your 7-Day Free Pass'];

  for i in 1..25 loop
    tpl_id := 'tpl-' || (125 + i);
    framework_idx := (i - 1 + 1) % 4 + 1;
    badge_idx := ((i - 1) * 3 + 5) % 6 + 1;
    base_price := 39 + ((i - 1) % 5) * 10;
    sales_count := 120 + ((i - 1) * 37 + 5 * 19) % 850;
    rating := (4.7 + ((i - 1) % 4) * 0.1)::numeric(2,1);
    pages_count := 6 + (i - 1) % 9;

    insert into public.templates (id, number, title, subtitle, category_id, category_name, category_full_name, icon, accent, framework, badge, price_usd, sales_count, rating, pages_count, hero_headline, hero_cta, preview_images, is_active) values
    (tpl_id, i, prefixes[i] || ' — ' || cat.name || ' UI', subtitles[((i - 1) % 5) + 1], cat.id, cat.name, cat.full_name, cat.icon, cat.accent, frameworks[framework_idx], badges[badge_idx], base_price, sales_count, rating, pages_count, hero_headlines[1], hero_ctas[1], '{}', true)
    on conflict (id) do update set
      title = excluded.title,
      subtitle = excluded.subtitle,
      framework = excluded.framework,
      badge = excluded.badge,
      price_usd = excluded.price_usd,
      sales_count = excluded.sales_count,
      rating = excluded.rating,
      pages_count = excluded.pages_count,
      updated_at = timezone('utc'::text, now());
  end loop;

  -- FASHION
  cat := (select * from public.categories where id = 'fashion');
  prefixes := array['Maison Nahdi', 'Vogue Velvet', 'Noir Atelier', 'Silk & Thread', 'Modest Luxe', 'Urban Drape', 'Aether Street', 'Chic Couture', 'Loom & Lace', 'Kaftan Royale', 'Prism Apparel', 'Aura Runway', 'Satin & Stitch', 'Dapper Club', 'Eclipse Wear', 'Haute Studio', 'Velvet Abaya', 'Nordic Minimal', 'Gala Edit', 'Monarch Cloth', 'TrendVibe', 'Atelier 26', 'Signature Fit', 'Opal Couture', 'LuxeThread'];
  subtitles := array['Luxury Editorial Lookbook', 'Streetwear Drop Storefront', 'Modest Fashion & Abaya House', 'Minimalist Capsule Wardrobe', 'Designer Couture Boutique'];
  hero_headlines := array['Autumn / Winter Royal Purple Capsule Collection'];
  hero_ctas := array['Shop The Runway Edit'];

  for i in 1..25 loop
    tpl_id := 'tpl-' || (150 + i);
    framework_idx := (i - 1 + 2) % 4 + 1;
    badge_idx := ((i - 1) * 3 + 6) % 6 + 1;
    base_price := 39 + ((i - 1) % 5) * 10;
    sales_count := 120 + ((i - 1) * 37 + 6 * 19) % 850;
    rating := (4.7 + ((i - 1) % 4) * 0.1)::numeric(2,1);
    pages_count := 6 + (i - 1) % 9;

    insert into public.templates (id, number, title, subtitle, category_id, category_name, category_full_name, icon, accent, framework, badge, price_usd, sales_count, rating, pages_count, hero_headline, hero_cta, preview_images, is_active) values
    (tpl_id, i, prefixes[i] || ' — ' || cat.name || ' UI', subtitles[((i - 1) % 5) + 1], cat.id, cat.name, cat.full_name, cat.icon, cat.accent, frameworks[framework_idx], badges[badge_idx], base_price, sales_count, rating, pages_count, hero_headlines[1], hero_ctas[1], '{}', true)
    on conflict (id) do update set
      title = excluded.title,
      subtitle = excluded.subtitle,
      framework = excluded.framework,
      badge = excluded.badge,
      price_usd = excluded.price_usd,
      sales_count = excluded.sales_count,
      rating = excluded.rating,
      pages_count = excluded.pages_count,
      updated_at = timezone('utc'::text, now());
  end loop;

  -- STARTUPS
  cat := (select * from public.categories where id = 'startups');
  prefixes := array['NexusAI', 'SynthFlow', 'CloudPulse', 'Metricly', 'Veloce SaaS', 'QuantumPay', 'DataForge', 'AetherOS', 'PromptCraft', 'ScaleUp AI', 'NovaStack', 'FinEdge', 'Orbit CRM', 'LaunchPad', 'HyperScale', 'NeuralGrid', 'CodeFlow', 'PulseAnalytics', 'VectorDB', 'Zenith Cloud', 'SparkAI', 'CoreAPI', 'FlowState', 'Stratos Tech', 'Crafto SaaS'];
  subtitles := array['AI SaaS Product Launch', 'Fintech & Crypto Wallet Web', 'B2B Analytics Dashboard Site', 'Developer API Documentation', 'Startup Waitlist & Pitch'];
  hero_headlines := array['Automate Your Entire Workflow with Enterprise AI'];
  hero_ctas := array['Start Free 14-Day Trial'];

  for i in 1..25 loop
    tpl_id := 'tpl-' || (175 + i);
    framework_idx := (i - 1 + 3) % 4 + 1;
    badge_idx := ((i - 1) * 3 + 7) % 6 + 1;
    base_price := 39 + ((i - 1) % 5) * 10;
    sales_count := 120 + ((i - 1) * 37 + 7 * 19) % 850;
    rating := (4.7 + ((i - 1) % 4) * 0.1)::numeric(2,1);
    pages_count := 6 + (i - 1) % 9;

    insert into public.templates (id, number, title, subtitle, category_id, category_name, category_full_name, icon, accent, framework, badge, price_usd, sales_count, rating, pages_count, hero_headline, hero_cta, preview_images, is_active) values
    (tpl_id, i, prefixes[i] || ' — ' || cat.name || ' UI', subtitles[((i - 1) % 5) + 1], cat.id, cat.name, cat.full_name, cat.icon, cat.accent, frameworks[framework_idx], badges[badge_idx], base_price, sales_count, rating, pages_count, hero_headlines[1], hero_ctas[1], '{}', true)
    on conflict (id) do update set
      title = excluded.title,
      subtitle = excluded.subtitle,
      framework = excluded.framework,
      badge = excluded.badge,
      price_usd = excluded.price_usd,
      sales_count = excluded.sales_count,
      rating = excluded.rating,
      pages_count = excluded.pages_count,
      updated_at = timezone('utc'::text, now());
  end loop;

end $$;

-- ============================================
-- SEED DATA: ALL-ACCESS PASS (as a special template)
-- ============================================
insert into public.templates (id, number, title, subtitle, category_id, category_name, category_full_name, icon, accent, framework, badge, price_usd, sales_count, rating, pages_count, hero_headline, hero_cta, preview_images, is_active) values
('all-access-pass', 0, 'Crafto AI All-Access Pass', 'Unlimited License — All 200+ Templates', 'all', 'All Access', 'Unlimited Agency License', 'fa-crown', 'from-amber-500 to-orange-600', 'All Frameworks', 'Best Seller', 149, 2847, 4.9, 200, 'Unlock Every Template Across All 8 Industries', 'Get All-Access Pass', '{}', true)
on conflict (id) do update set
  title = excluded.title,
  subtitle = excluded.subtitle,
  price_usd = excluded.price_usd,
  sales_count = excluded.sales_count,
  rating = excluded.rating,
  updated_at = timezone('utc'::text, now());