-- Migration 020: Fix recursive users policies for super admins
-- Addresses infinite recursion errors when policies referenced the users table

-- Helper function to check super admin role without triggering RLS recursion
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS boolean
SECURITY DEFINER
SET search_path = public
LANGUAGE sql
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.users
    WHERE id = auth.uid()
      AND role = 'super-admin'
  );
$$;

GRANT EXECUTE ON FUNCTION public.is_super_admin() TO authenticated, service_role;

-- Replace recursive policies with calls to the helper
DROP POLICY IF EXISTS "Super admins can read all users" ON users;
DROP POLICY IF EXISTS "Super admins can update all users" ON users;

CREATE POLICY "Super admins can read all users"
  ON users
  FOR SELECT
  USING (public.is_super_admin());

CREATE POLICY "Super admins can update all users"
  ON users
  FOR UPDATE
  USING (public.is_super_admin());
