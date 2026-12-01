-- Enable required extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ============================================
-- USERS TABLE (extends Supabase auth.users)
-- ============================================
create table if not exists public.users (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  full_name text,
  avatar_url text,
  role text default 'user' check (role in ('user', 'admin', 'agency')),
  license_type text default 'single' check (license_type in ('single', 'agency', 'all_access')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.users enable row level security;

-- Policies
create policy "Users can view own profile" on public.users
  for select using (auth.uid() = id);

create policy "Users can update own profile" on public.users
  for update using (auth.uid() = id);

create policy "Admins can view all users" on public.users
  for select using (
    exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );

-- Function to handle new user signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.users (id, email, full_name, avatar_url, role, license_type)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url',
    'user',
    'single'
  );
  return new;
end $$;

-- Trigger for new user signup
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================
-- CATEGORIES TABLE
-- ============================================
create table if not exists public.categories (
  id text primary key,
  name text not null,
  full_name text not null,
  icon text not null,
  accent text not null,
  description text,
  template_count integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.categories enable row level security;

create policy "Categories are viewable by everyone" on public.categories
  for select using (true);

-- ============================================
-- TEMPLATES TABLE
-- ============================================
create table if not exists public.templates (
  id text primary key,
  number integer not null,
  title text not null,
  subtitle text not null,
  category_id text references public.categories(id) not null,
  category_name text not null,
  category_full_name text not null,
  icon text not null,
  accent text not null,
  framework text not null check (framework in ('HTML5 + Tailwind', 'React + Next.js', 'Vue + Nuxt', 'Webflow / Framer')),
  badge text check (badge in ('Best Seller', 'AI Powered', 'Hot', 'New')),
  price_usd integer not null,
  sales_count integer default 0,
  rating numeric(2,1) default 4.7,
  pages_count integer default 6,
  hero_headline text not null,
  hero_cta text not null,
  preview_images text[] default '{}',
  source_files_url text,
  figma_url text,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.templates enable row level security;

create policy "Active templates are viewable by everyone" on public.templates
  for select using (is_active = true);

create policy "Admins can manage templates" on public.templates
  for all using (
    exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );

-- ============================================
-- ORDERS TABLE
-- ============================================
create table if not exists public.orders (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  stripe_session_id text unique,
  stripe_payment_intent_id text unique,
  currency text default 'USD' not null,
  amount_usd integer not null,
  amount_local integer not null,
  status text default 'pending' check (status in ('pending', 'completed', 'failed', 'refunded')),
  license_keys jsonb default '{}',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.orders enable row level security;

create policy "Users can view own orders" on public.orders
  for select using (auth.uid() = user_id);

create policy "Users can create own orders" on public.orders
  for insert with check (auth.uid() = user_id);

create policy "Admins can view all orders" on public.orders
  for select using (
    exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );

-- ============================================
-- ORDER ITEMS TABLE
-- ============================================
create table if not exists public.order_items (
  id uuid default gen_random_uuid() primary key,
  order_id uuid references public.orders(id) on delete cascade not null,
  template_id text references public.templates(id) on delete cascade not null,
  price_usd integer not null,
  license_key text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.order_items enable row level security;

create policy "Users can view own order items" on public.order_items
  for select using (
    exists (select 1 from public.orders where id = order_id and user_id = auth.uid())
  );

create policy "Admins can view all order items" on public.order_items
  for select using (
    exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );

-- ============================================
-- CUSTOMIZATIONS TABLE (AI Template Modifications)
-- ============================================
create table if not exists public.customizations (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  template_id text references public.templates(id) on delete cascade not null,
  prompt text not null,
  ai_response text,
  generated_files jsonb,
  status text default 'pending' check (status in ('pending', 'processing', 'completed', 'failed')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.customizations enable row level security;

create policy "Users can view own customizations" on public.customizations
  for select using (auth.uid() = user_id);

create policy "Users can create own customizations" on public.customizations
  for insert with check (auth.uid() = user_id);

create policy "Users can update own customizations" on public.customizations
  for update using (auth.uid() = user_id);

-- ============================================
-- STORAGE BUCKETS
-- ============================================
-- Template source files bucket
insert into storage.buckets (id, name, public) values ('template-files', 'template-files', false)
on conflict (id) do nothing;

-- Customization output bucket
insert into storage.buckets (id, name, public) values ('customizations', 'customizations', false)
on conflict (id) do nothing;

-- Public assets bucket (images, previews)
insert into storage.buckets (id, name, public) values ('assets', 'assets', true)
on conflict (id) do nothing;

-- Storage policies for template-files (private, only buyers can access)
create policy "Users can download purchased templates" on storage.objects
  for select using (
    bucket_id = 'template-files' and
    exists (
      select 1 from public.order_items oi
      join public.orders o on o.id = oi.order_id
      where o.user_id = auth.uid()
      and o.status = 'completed'
      and oi.template_id = (storage.foldername(name))[1]
    )
  );

create policy "Admins can manage template files" on storage.objects
  for all using (
    bucket_id = 'template-files' and
    exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );

-- Storage policies for customizations (private, only owner can access)
create policy "Users can manage own customizations" on storage.objects
  for all using (
    bucket_id = 'customizations' and
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- Storage policies for assets (public read, admin write)
create policy "Assets are publicly readable" on storage.objects
  for select using (bucket_id = 'assets');

create policy "Admins can manage assets" on storage.objects
  for all using (
    bucket_id = 'assets' and
    exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );

-- ============================================
-- HELPER FUNCTIONS
-- ============================================

-- Generate license key
create or replace function public.generate_license_key()
returns text language plpgsql as $$
declare
  key text;
begin
  key := 'CRAFTO-' || upper(encode(gen_random_bytes(12), 'hex'));
  return key;
end $$;

-- Check if user owns template
create or replace function public.user_owns_template(user_uuid uuid, template_text text)
returns boolean language plpgsql as $$
declare
  owns boolean;
begin
  select exists (
    select 1 from public.order_items oi
    join public.orders o on o.id = oi.order_id
    where o.user_id = user_uuid
    and o.status = 'completed'
    and oi.template_id = template_text
  ) into owns;
  return owns;
end $$;

-- Check if user has all-access pass
create or replace function public.user_has_all_access(user_uuid uuid)
returns boolean language plpgsql as $$
declare
  has_access boolean;
begin
  select exists (
    select 1 from public.orders o
    join public.order_items oi on oi.order_id = o.id
    where o.user_id = user_uuid
    and o.status = 'completed'
    and oi.template_id = 'all-access-pass'
  ) into has_access;
  return has_access;
end $$;

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================
create index if not exists idx_templates_category on public.templates(category_id);
create index if not exists idx_templates_active on public.templates(is_active);
create index if not exists idx_templates_framework on public.templates(framework);
create index if not exists idx_templates_badge on public.templates(badge);
create index if not exists idx_orders_user on public.orders(user_id);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_order_items_order on public.order_items(order_id);
create index if not exists idx_order_items_template on public.order_items(template_id);
create index if not exists idx_customizations_user on public.customizations(user_id);
create index if not exists idx_customizations_template on public.customizations(template_id);