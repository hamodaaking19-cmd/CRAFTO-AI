-- ============================================
-- HELPER FUNCTIONS FOR STRIPE INTEGRATION
-- ============================================

-- Increment template sales count
create or replace function public.increment_template_sales(template_id text)
returns void language plpgsql as $$
begin
  update public.templates
  set sales_count = sales_count + 1,
      updated_at = timezone('utc'::text, now())
  where id = template_id;
end $$;

-- Get user's purchased template IDs
create or replace function public.get_user_purchased_templates(user_uuid uuid)
returns setof text language plpgsql as $$
begin
  return query
  select oi.template_id
  from public.order_items oi
  join public.orders o on o.id = oi.order_id
  where o.user_id = user_uuid
  and o.status = 'completed';
end $$;

-- Check if user can download template
create or replace function public.can_user_download_template(user_uuid uuid, template_text text)
returns boolean language plpgsql as $$
declare
  has_access boolean;
  is_all_access boolean;
begin
  -- Check all-access pass
  select exists (
    select 1 from public.order_items oi
    join public.orders o on o.id = oi.order_id
    where o.user_id = user_uuid
    and o.status = 'completed'
    and oi.template_id = 'all-access-pass'
  ) into is_all_access;

  if is_all_access then
    return true;
  end if;

  -- Check specific template ownership
  select exists (
    select 1 from public.order_items oi
    join public.orders o on o.id = oi.order_id
    where o.user_id = user_uuid
    and o.status = 'completed'
    and oi.template_id = template_text
  ) into has_access;

  return has_access;
end $$;