-- Drop all existing policies on users and templates that cause recursion
DROP POLICY IF EXISTS "Admins can view all users" ON public.users;
DROP POLICY IF EXISTS "Admins can manage templates" ON public.templates;
DROP POLICY IF EXISTS "Active templates are viewable by everyone" ON public.templates;

-- Re-create safe policies without circular dependency
CREATE POLICY "Public read active templates" ON public.templates
  FOR SELECT USING (is_active = true);

CREATE POLICY "Allow public read users" ON public.users
  FOR SELECT USING (true);

CREATE POLICY "Allow users update own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);
