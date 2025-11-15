-- Fix: Simplify the INSERT policy to not use get_user_role()
-- Instead, directly check the users table which bypasses the recursion issue

DROP POLICY IF EXISTS "Restaurant admins can create restaurants" ON restaurants;

CREATE POLICY "Restaurant admins can create restaurants" 
ON restaurants 
FOR INSERT 
TO authenticated
WITH CHECK (
  auth.uid() = owner_id 
  AND EXISTS (
    SELECT 1 FROM users 
    WHERE users.id = auth.uid() 
    AND users.role IN ('restaurant-admin', 'super-admin')
  )
);