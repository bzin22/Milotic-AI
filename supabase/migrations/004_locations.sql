-- Migration 004: Locations table
-- Physical restaurant locations

CREATE TABLE locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  address TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  display_id TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_locations_restaurant ON locations(restaurant_id);
CREATE INDEX idx_locations_display_id ON locations(display_id);
CREATE INDEX idx_locations_active ON locations(is_active) WHERE is_active = true;
CREATE INDEX idx_locations_coords ON locations(latitude, longitude);

-- Trigger to update updated_at timestamp
CREATE TRIGGER update_locations_updated_at
  BEFORE UPDATE ON locations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Comments
COMMENT ON TABLE locations IS 'Physical restaurant locations';
COMMENT ON COLUMN locations.display_id IS 'Human-readable location identifier (e.g., BBL-MSG-01)';
COMMENT ON COLUMN locations.latitude IS 'Location latitude coordinate';
COMMENT ON COLUMN locations.longitude IS 'Location longitude coordinate';

-- ============================================================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================================================

ALTER TABLE locations ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read locations from their restaurant
CREATE POLICY "Users can read restaurant locations"
  ON locations
  FOR SELECT
  USING (
    current_user_restaurant_id() = restaurant_id
    OR is_super_admin()
  );

-- Policy: Users can manage locations from their restaurant
CREATE POLICY "Users can manage restaurant locations"
  ON locations
  FOR ALL
  USING (
    current_user_restaurant_id() = restaurant_id
    OR is_super_admin()
  )
  WITH CHECK (
    current_user_restaurant_id() = restaurant_id
    OR is_super_admin()
  );

