-- 1. FIX INFINITE RECURSION IN USERS TABLE
DROP POLICY IF EXISTS "Admins can view all users" ON public.users;
CREATE POLICY "Admins can view all users" ON public.users
  FOR SELECT USING (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

-- 2. FIX INFINITE RECURSION IN TEMPLATES TABLE
DROP POLICY IF EXISTS "Admins can manage templates" ON public.templates;
CREATE POLICY "Admins can manage templates" ON public.templates
  FOR ALL USING (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

-- 3. FIX INFINITE RECURSION IN ORDERS TABLE
DROP POLICY IF EXISTS "Admins can view all orders" ON public.orders;
CREATE POLICY "Admins can view all orders" ON public.orders
  FOR SELECT USING (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

-- 4. FIX INFINITE RECURSION IN ORDER_ITEMS TABLE
DROP POLICY IF EXISTS "Admins can view all order_items" ON public.order_items;
CREATE POLICY "Admins can view all order_items" ON public.order_items
  FOR SELECT USING (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

-- 5. FIX INFINITE RECURSION IN STORAGE POLICIES
DROP POLICY IF EXISTS "Admins can manage template files" ON storage.objects;
CREATE POLICY "Admins can manage template files" ON storage.objects
  FOR ALL USING (
    bucket_id = 'template-files' AND
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

DROP POLICY IF EXISTS "Admins can manage assets" ON storage.objects;
CREATE POLICY "Admins can manage assets" ON storage.objects
  FOR ALL USING (
    bucket_id = 'assets' AND
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );
