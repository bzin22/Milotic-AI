-- Debug queries for restaurant creation issue
-- Run these in Supabase SQL Editor while logged in as your user

-- 1. Check what auth.uid() returns
SELECT auth.uid() as current_auth_uid;

-- 2. Check your user record
SELECT id, email, name, role, restaurant_id 
FROM users 
WHERE id = auth.uid();

-- 3. Test get_user_role() function
SELECT get_user_role() as my_role;

-- 4. Check if the policy condition would pass
SELECT 
  auth.uid() IS NOT NULL as has_auth_uid,
  get_user_role() as role,
  get_user_role() IN ('restaurant-admin', 'super-admin') as role_check_passes;

-- 5. Check current restaurant INSERT policy
SELECT 
  policyname, 
  with_check
FROM pg_policies 
WHERE tablename = 'restaurants' 
AND cmd = 'INSERT';

-- 6. Check if get_user_role function exists and is granted
SELECT 
  p.proname,
  pg_get_functiondef(p.oid) as definition
FROM pg_proc p
WHERE p.proname = 'get_user_role';

