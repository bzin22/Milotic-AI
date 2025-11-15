-- Migration: Add proper role checking to restaurant creation
-- Adds get_user_role() helper function and updates policy to check role

-- Create helper function to safely get current user's role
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

-- Update restaurant creation policy to check role
DROP POLICY IF EXISTS "Restaurant admins can create restaurants" ON restaurants;

CREATE POLICY "Restaurant admins can create restaurants"
  ON restaurants
  FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL
    AND get_user_role() IN ('restaurant-admin', 'super-admin')
  );

