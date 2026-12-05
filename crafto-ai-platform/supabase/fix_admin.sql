-- FIX ADMIN POLICIES: Re-add admin policies safely now that users SELECT is open (USING true)
-- No recursion because users SELECT policy is USING (true) - constant, no subquery on same table

-- Admin can manage templates (SELECT, INSERT, UPDATE, DELETE)
DROP POLICY IF EXISTS "Admins can manage templates" ON public.templates;
CREATE POLICY "Admins can manage templates" ON public.templates
  FOR ALL USING (
    exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );

-- Admin can view all orders
DROP POLICY IF EXISTS "Admins can view all orders" ON public.orders;
CREATE POLICY "Admins can view all orders" ON public.orders
  FOR SELECT USING (
    exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );

-- Admin can view all order items
DROP POLICY IF EXISTS "Admins can view all order_items" ON public.order_items;
CREATE POLICY "Admins can view all order_items" ON public.order_items
  FOR SELECT USING (
    exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );

-- Admin can manage template files
DROP POLICY IF EXISTS "Admins can manage template files" ON storage.objects;
CREATE POLICY "Admins can manage template files" ON storage.objects
  FOR ALL USING (
    bucket_id = 'template-files' AND
    exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );

-- Admin can manage assets
DROP POLICY IF EXISTS "Admins can manage assets" ON storage.objects;
CREATE POLICY "Admins can manage assets" ON storage.objects
  FOR ALL USING (
    bucket_id = 'assets' AND
    exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );

-- Allow admins to update template status
DROP POLICY IF EXISTS "Admins can update template status" ON public.templates;
CREATE POLICY "Admins can update template status" ON public.templates
  FOR UPDATE USING (
    exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  )
  WITH CHECK (
    exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );