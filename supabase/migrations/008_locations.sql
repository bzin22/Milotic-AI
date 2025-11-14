-- Migration 008: Locations table
-- Physical restaurant locations

CREATE TABLE IF NOT EXISTS locations (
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

-- Update devices table to add foreign key to locations
ALTER TABLE devices
  DROP COLUMN IF EXISTS location_id;

ALTER TABLE devices
  ADD COLUMN location_id UUID REFERENCES locations(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_devices_location ON devices(location_id);

-- Comments
COMMENT ON TABLE locations IS 'Physical restaurant locations';
COMMENT ON COLUMN locations.display_id IS 'Human-readable location identifier (e.g., BBL-MSG-01)';
COMMENT ON COLUMN locations.latitude IS 'Location latitude coordinate';
COMMENT ON COLUMN locations.longitude IS 'Location longitude coordinate';

