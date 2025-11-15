-- Migration 018: Allow users to create their first restaurant
-- This enables new users to create a restaurant during onboarding

-- Policy: Restaurant admins can create restaurants
CREATE POLICY "Restaurant admins can create restaurants"
  ON restaurants
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('restaurant-admin', 'super-admin')
    )
  );

