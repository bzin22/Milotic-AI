-- Migration 017: Fix user roles constraint
-- This updates the role constraint to match the new role names used in auth

-- First, drop the old constraint
ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_role_check;

-- Then update any existing 'restaurant-owner' roles to 'restaurant-admin' and 'staff' to 'location-manager'
UPDATE public.users SET role = 'restaurant-admin' WHERE role = 'restaurant-owner';
UPDATE public.users SET role = 'location-manager' WHERE role = 'staff';

-- Finally, add the new constraint with updated role values
ALTER TABLE public.users ADD CONSTRAINT users_role_check 
  CHECK (role IN ('super-admin', 'restaurant-admin', 'location-manager'));

