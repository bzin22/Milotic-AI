-- Debug script to check restaurant creation issue

-- Check if get_user_role function exists
SELECT proname, prosrc 
FROM pg_proc 
WHERE proname = 'get_user_role';

-- Check current restaurant policies
SELECT schemaname, tablename, policyname, cmd, qual, with_check
FROM pg_policies 
WHERE tablename = 'restaurants'
ORDER BY policyname;

-- Check if RLS is enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename = 'restaurants';

