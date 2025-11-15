-- Drop and recreate the INSERT policy for restaurants
DROP POLICY IF EXISTS "Restaurant admins can create restaurants" ON restaurants;

CREATE POLICY "Restaurant admins can create restaurants" 
ON restaurants 
FOR INSERT 
TO authenticated
WITH CHECK (
  auth.uid() = owner_id 
  AND get_user_role() IN ('restaurant-admin', 'super-admin')
);