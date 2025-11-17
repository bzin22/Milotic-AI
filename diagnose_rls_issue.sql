-- Diagnostic queries for Restaurant Creation RLS Issue
-- Run these queries while authenticated as the restaurant-admin user
-- that is having trouble creating restaurants

-- ============================================================================
-- STEP 1: Check current authentication
-- ============================================================================
SELECT 
  'Current Auth UID' as check_name,
  auth.uid() as value,
  CASE 
    WHEN auth.uid() IS NULL THEN '❌ FAIL - Not authenticated'
    ELSE '✅ PASS - User is authenticated'
  END as status;

-- ============================================================================
-- STEP 2: Check if user exists in users table
-- ============================================================================
SELECT 
  'User Exists' as check_name,
  COUNT(*) as value,
  CASE 
    WHEN COUNT(*) = 0 THEN '❌ FAIL - User not found in users table'
    WHEN COUNT(*) = 1 THEN '✅ PASS - User found'
    ELSE '⚠️ WARNING - Multiple users found (should not happen)'
  END as status
FROM users 
WHERE id = auth.uid();

-- ============================================================================
-- STEP 3: Check user's role in database
-- ============================================================================
SELECT 
  'User Role' as check_name,
  role as value,
  CASE 
    WHEN role IS NULL THEN '❌ FAIL - Role is NULL'
    WHEN role IN ('restaurant-admin', 'super-admin') THEN '✅ PASS - Role allows restaurant creation'
    ELSE '❌ FAIL - Role does not allow restaurant creation'
  END as status
FROM users 
WHERE id = auth.uid();

-- ============================================================================
-- STEP 4: Test get_user_role() function directly
-- ============================================================================
SELECT 
  'get_user_role() Result' as check_name,
  get_user_role() as value,
  CASE 
    WHEN get_user_role() IS NULL THEN '❌ FAIL - Function returns NULL'
    WHEN get_user_role() IN ('restaurant-admin', 'super-admin') THEN '✅ PASS - Function returns valid role'
    ELSE '❌ FAIL - Function returns invalid role'
  END as status;

-- ============================================================================
-- STEP 5: Test the exact policy condition
-- ============================================================================
SELECT 
  'Policy Condition Test' as check_name,
  CASE 
    WHEN auth.uid() IS NOT NULL AND get_user_role() IN ('restaurant-admin', 'super-admin') 
    THEN 'TRUE' 
    ELSE 'FALSE' 
  END as value,
  CASE 
    WHEN auth.uid() IS NOT NULL AND get_user_role() IN ('restaurant-admin', 'super-admin')
    THEN '✅ PASS - Policy condition should allow INSERT'
    ELSE '❌ FAIL - Policy condition blocks INSERT'
  END as status;

-- ============================================================================
-- STEP 6: Check if get_user_role() function exists and has correct permissions
-- ============================================================================
SELECT 
  'get_user_role() Function Info' as check_name,
  json_build_object(
    'function_exists', COUNT(*) > 0,
    'security_type', MAX(prosecdef::text),
    'language', MAX(l.lanname)
  ) as value,
  CASE 
    WHEN COUNT(*) = 0 THEN '❌ FAIL - Function does not exist'
    WHEN MAX(prosecdef) = false THEN '⚠️ WARNING - Function is not SECURITY DEFINER'
    ELSE '✅ PASS - Function configured correctly'
  END as status
FROM pg_proc p
JOIN pg_namespace n ON p.pronamespace = n.oid
JOIN pg_language l ON p.prolang = l.oid
WHERE n.nspname = 'public' 
  AND p.proname = 'get_user_role';

-- ============================================================================
-- STEP 7: Check RLS policies on restaurants table
-- ============================================================================
SELECT 
  'Restaurant INSERT Policy' as check_name,
  json_build_object(
    'policy_name', polname,
    'command', polcmd,
    'with_check', pg_get_expr(polwithcheck, polrelid)
  ) as value,
  '📋 INFO - Current policy definition' as status
FROM pg_policy
WHERE polrelid = 'restaurants'::regclass
  AND polcmd = 'a'; -- 'a' = INSERT command

-- ============================================================================
-- STEP 8: Check RLS policies on users table (that might affect get_user_role())
-- ============================================================================
SELECT 
  'Users Table RLS Policies' as check_name,
  json_agg(
    json_build_object(
      'policy_name', polname,
      'command', polcmd,
      'permissive', polpermissive,
      'roles', polroles
    )
  ) as value,
  '📋 INFO - All policies on users table' as status
FROM pg_policy
WHERE polrelid = 'users'::regclass;

-- ============================================================================
-- STEP 9: Full user record (for debugging)
-- ============================================================================
SELECT 
  'Full User Record' as check_name,
  row_to_json(users.*) as value,
  '📋 INFO - Complete user data' as status
FROM users 
WHERE id = auth.uid();

-- ============================================================================
-- STEP 10: Test if we can bypass RLS and see what happens
-- ============================================================================
-- This will tell us if the issue is specifically with RLS
SELECT 
  'RLS Enabled on Restaurants' as check_name,
  relrowsecurity as value,
  CASE 
    WHEN relrowsecurity = true THEN '📋 INFO - RLS is enabled (expected)'
    ELSE '⚠️ WARNING - RLS is disabled'
  END as status
FROM pg_class
WHERE relname = 'restaurants';

-- ============================================================================
-- SUMMARY: Run all checks together
-- ============================================================================
SELECT '========================================' as separator;
SELECT 'DIAGNOSTIC SUMMARY' as title;
SELECT '========================================' as separator;

WITH checks AS (
  SELECT 
    CASE WHEN auth.uid() IS NOT NULL THEN 1 ELSE 0 END as auth_check,
    CASE WHEN EXISTS(SELECT 1 FROM users WHERE id = auth.uid()) THEN 1 ELSE 0 END as user_exists,
    CASE WHEN get_user_role() IN ('restaurant-admin', 'super-admin') THEN 1 ELSE 0 END as role_check,
    CASE WHEN auth.uid() IS NOT NULL AND get_user_role() IN ('restaurant-admin', 'super-admin') THEN 1 ELSE 0 END as full_policy
)
SELECT 
  'Authentication Check' as test,
  auth_check as passed,
  CASE WHEN auth_check = 1 THEN '✅ PASS' ELSE '❌ FAIL' END as status
FROM checks
UNION ALL
SELECT 
  'User Exists Check' as test,
  user_exists as passed,
  CASE WHEN user_exists = 1 THEN '✅ PASS' ELSE '❌ FAIL' END as status
FROM checks
UNION ALL
SELECT 
  'Role Check' as test,
  role_check as passed,
  CASE WHEN role_check = 1 THEN '✅ PASS' ELSE '❌ FAIL' END as status
FROM checks
UNION ALL
SELECT 
  'Full Policy Check' as test,
  full_policy as passed,
  CASE WHEN full_policy = 1 THEN '✅ PASS - Policy SHOULD allow INSERT' ELSE '❌ FAIL - Policy blocks INSERT' END as status
FROM checks;





