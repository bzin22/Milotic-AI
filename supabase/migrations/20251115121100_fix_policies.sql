-- Migration: Fix recursive RLS policy bugs
-- This migration fixes the restaurant INSERT policy that was causing recursion

-- Helper function to safely get current user's role
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT
SECURITY DEFINER
SET search_path = public
LANGUAGE SQL
AS $$
  SELECT role FROM users WHERE id = auth.uid();
$$;

GRANT EXECUTE ON FUNCTION get_user_role() TO authenticated, service_role;

COMMENT ON FUNCTION get_user_role() IS 'Get current user role (bypasses RLS to avoid recursion)';

-- Fix restaurant creation policy (use helper function to avoid recursion)
DROP POLICY IF EXISTS "Restaurant admins can create restaurants" ON restaurants;

CREATE POLICY "Restaurant admins can create restaurants"
  ON restaurants
  FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL
    AND get_user_role() IN ('restaurant-admin', 'super-admin')
  );

-- Verify all other policies are using helper functions correctly
-- (No changes needed - other policies already use is_super_admin() and current_user_restaurant_id())

