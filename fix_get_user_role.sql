-- Fix the get_user_role function that has an incomplete definition

DROP FUNCTION IF EXISTS get_user_role();

CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT
SECURITY DEFINER
SET search_path = public
LANGUAGE SQL
STABLE
AS $$
  SELECT role FROM public.users WHERE id = auth.uid();
$$;

GRANT EXECUTE ON FUNCTION get_user_role() TO authenticated, service_role, anon;

COMMENT ON FUNCTION get_user_role() IS 'Get current user role (bypasses RLS to avoid recursion)';

-- Test the function
SELECT get_user_role() as test_result;

