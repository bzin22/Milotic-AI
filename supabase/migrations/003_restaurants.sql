-- Migration 003: Restaurants table
-- Restaurant/brand information

CREATE TABLE restaurants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  brand_name TEXT NOT NULL,
  logo_url TEXT,
  owner_id UUID REFERENCES users(id) ON DELETE SET NULL,
  is_active BOOLEAN DEFAULT true,
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_restaurants_owner ON restaurants(owner_id);
CREATE INDEX idx_restaurants_active ON restaurants(is_active) WHERE is_active = true;
CREATE INDEX idx_restaurants_brand_name ON restaurants(brand_name);

-- Trigger to update updated_at timestamp
CREATE TRIGGER update_restaurants_updated_at
  BEFORE UPDATE ON restaurants
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Add foreign key constraint to users table (now that restaurants exists)
ALTER TABLE users
  ADD CONSTRAINT fk_users_restaurant
  FOREIGN KEY (restaurant_id)
  REFERENCES restaurants(id)
  ON DELETE SET NULL;

-- Comments
COMMENT ON TABLE restaurants IS 'Restaurant brands and their settings';
COMMENT ON COLUMN restaurants.brand_name IS 'Public-facing brand name';
COMMENT ON COLUMN restaurants.settings IS 'Restaurant settings (primaryColor, timezone, currency)';

-- ============================================================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================================================

ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own restaurant
CREATE POLICY "Users can read own restaurant"
  ON restaurants
  FOR SELECT
  USING (
    current_user_restaurant_id() = id
    OR is_super_admin()
  );

-- Policy: Restaurant admins can update their restaurant
CREATE POLICY "Restaurant admins can update own restaurant"
  ON restaurants
  FOR UPDATE
  USING (
    current_user_restaurant_id() = id
    OR is_super_admin()
  );

-- Policy: Restaurant admins can create restaurants
CREATE POLICY "Restaurant admins can create restaurants"
  ON restaurants
  FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL
    AND (
      (SELECT role FROM users WHERE id = auth.uid()) IN ('restaurant-admin', 'super-admin')
    )
  );

-- Policy: Super admins can delete restaurants
CREATE POLICY "Super admins can delete restaurants"
  ON restaurants
  FOR DELETE
  USING (is_super_admin());

