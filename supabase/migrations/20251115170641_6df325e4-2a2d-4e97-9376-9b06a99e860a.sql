-- Fix the get_user_role function with proper permissions (without dropping)
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT
SECURITY DEFINER
SET search_path = public
LANGUAGE SQL
STABLE
AS $$
  SELECT role FROM public.users WHERE id = auth.uid();
$$;

-- Critical: Grant execute permissions to all user types
GRANT EXECUTE ON FUNCTION get_user_role() TO authenticated, service_role, anon;

COMMENT ON FUNCTION get_user_role() IS 'Get current user role (bypasses RLS to avoid recursion)';