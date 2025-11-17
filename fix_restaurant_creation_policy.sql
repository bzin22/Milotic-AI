-- Fix Restaurant Creation RLS Policy
-- Run this script to ensure the policy is correctly configured

-- ============================================================================
-- STEP 1: Verify and recreate get_user_role() function
-- ============================================================================

-- Drop and recreate to ensure it's clean
DROP FUNCTION IF EXISTS get_user_role();

CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT
SECURITY DEFINER
SET search_path = public
LANGUAGE SQL
STABLE -- Mark as STABLE since it won't change within a transaction
AS $$
  SELECT role FROM public.users WHERE id = auth.uid();
$$;

-- Grant permissions
GRANT EXECUTE ON FUNCTION get_user_role() TO authenticated, service_role, anon;

-- Add comment
COMMENT ON FUNCTION get_user_role() IS 'Get current user role (bypasses RLS to avoid recursion)';

-- ============================================================================
-- STEP 2: Test the function works
-- ============================================================================

DO $$
DECLARE
  test_role TEXT;
BEGIN
  test_role := get_user_role();
  RAISE NOTICE 'get_user_role() returned: %', COALESCE(test_role, 'NULL');
  
  IF test_role IS NULL THEN
    RAISE WARNING 'get_user_role() returned NULL - user may not exist in users table';
  ELSIF test_role IN ('restaurant-admin', 'super-admin') THEN
    RAISE NOTICE 'Role % allows restaurant creation', test_role;
  ELSE
    RAISE WARNING 'Role % does not allow restaurant creation', test_role;
  END IF;
END $$;

-- ============================================================================
-- STEP 3: Drop and recreate the restaurant INSERT policy
-- ============================================================================

-- Drop existing policy
DROP POLICY IF EXISTS "Restaurant admins can create restaurants" ON restaurants;

-- Create fresh policy with explicit conditions
CREATE POLICY "Restaurant admins can create restaurants"
  ON restaurants
  FOR INSERT
  TO authenticated -- Explicitly specify this is for authenticated users only
  WITH CHECK (
    -- User must be authenticated
    auth.uid() IS NOT NULL
    -- AND user role must be restaurant-admin or super-admin
    AND get_user_role() IN ('restaurant-admin', 'super-admin')
  );

-- ============================================================================
-- STEP 4: Verify the policy was created
-- ============================================================================

DO $$
DECLARE
  policy_count INTEGER;
  policy_def TEXT;
BEGIN
  -- Count policies
  SELECT COUNT(*) INTO policy_count
  FROM pg_policy
  WHERE polrelid = 'restaurants'::regclass
    AND polname = 'Restaurant admins can create restaurants'
    AND polcmd = 'a'; -- 'a' = INSERT
  
  IF policy_count = 0 THEN
    RAISE EXCEPTION 'Policy was not created!';
  ELSIF policy_count > 1 THEN
    RAISE WARNING 'Multiple policies found with same name (this should not happen)';
  ELSE
    -- Get policy definition
    SELECT pg_get_expr(polwithcheck, polrelid) INTO policy_def
    FROM pg_policy
    WHERE polrelid = 'restaurants'::regclass
      AND polname = 'Restaurant admins can create restaurants'
      AND polcmd = 'a';
    
    RAISE NOTICE 'Policy created successfully!';
    RAISE NOTICE 'Policy definition: %', policy_def;
  END IF;
END $$;

-- ============================================================================
-- STEP 5: Alternative approach - Try a simpler policy temporarily
-- ============================================================================

-- If the above doesn't work, you can try this simpler version for testing:
-- This removes the get_user_role() call and directly queries the users table

/*
DROP POLICY IF EXISTS "Restaurant admins can create restaurants" ON restaurants;

CREATE POLICY "Restaurant admins can create restaurants"
  ON restaurants
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
        AND users.role IN ('restaurant-admin', 'super-admin')
    )
  );
*/

-- ============================================================================
-- STEP 6: Test the policy
-- ============================================================================

-- Uncomment and run this section to test (replace 'Test Restaurant' with actual values)
/*
DO $$
DECLARE
  test_result BOOLEAN;
  test_user_id UUID;
  test_role TEXT;
BEGIN
  -- Get current user
  test_user_id := auth.uid();
  test_role := get_user_role();
  
  RAISE NOTICE 'Testing policy for user: %', test_user_id;
  RAISE NOTICE 'User role: %', test_role;
  
  -- Test if policy condition would pass
  SELECT (auth.uid() IS NOT NULL AND get_user_role() IN ('restaurant-admin', 'super-admin'))
  INTO test_result;
  
  RAISE NOTICE 'Policy condition evaluates to: %', test_result;
  
  IF test_result THEN
    RAISE NOTICE 'Policy SHOULD allow INSERT';
  ELSE
    RAISE NOTICE 'Policy WILL block INSERT';
  END IF;
END $$;
*/

-- ============================================================================
-- COMPLETION MESSAGE
-- ============================================================================

DO $$
BEGIN
  RAISE NOTICE '';
  RAISE NOTICE '✅ Restaurant creation policy has been reset!';
  RAISE NOTICE '';
  RAISE NOTICE 'Next steps:';
  RAISE NOTICE '1. Try creating a restaurant again';
  RAISE NOTICE '2. If it still fails, uncomment and run the test section (Step 6)';
  RAISE NOTICE '3. If the test shows policy should pass but INSERT still fails,';
  RAISE NOTICE '   uncomment and try the alternative policy in Step 5';
  RAISE NOTICE '';
END $$;





