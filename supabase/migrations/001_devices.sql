-- Migration 001: Devices table
-- Creates table for tracking Raspberry Pi devices

CREATE TABLE IF NOT EXISTS devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  leader_side_name TEXT DEFAULT 'Leader Display',
  follower_side_name TEXT DEFAULT 'Follower Display',
  location_id UUID,
  restaurant_id UUID,
  is_active BOOLEAN DEFAULT true,
  last_heartbeat TIMESTAMPTZ,
  config JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_devices_restaurant ON devices(restaurant_id);
CREATE INDEX idx_devices_location ON devices(location_id);
CREATE INDEX idx_devices_device_id ON devices(device_id);
CREATE INDEX idx_devices_active ON devices(is_active) WHERE is_active = true;

-- Row Level Security
ALTER TABLE devices ENABLE ROW LEVEL SECURITY;

-- Policy: Devices viewable by authenticated users (restaurant-scoped)
CREATE POLICY "Devices viewable by restaurant owner"
  ON devices FOR SELECT
  USING (
    auth.jwt() ->> 'restaurant_id' = restaurant_id::text
    OR auth.role() = 'service_role'
  );

-- Policy: Devices insertable by authenticated users
CREATE POLICY "Devices insertable by authenticated users"
  ON devices FOR INSERT
  WITH CHECK (
    auth.role() = 'authenticated'
    OR auth.role() = 'service_role'
  );

-- Policy: Devices updatable by restaurant owner or service role
CREATE POLICY "Devices updatable by restaurant owner"
  ON devices FOR UPDATE
  USING (
    auth.jwt() ->> 'restaurant_id' = restaurant_id::text
    OR auth.role() = 'service_role'
  );

-- Policy: Devices deletable by restaurant owner
CREATE POLICY "Devices deletable by restaurant owner"
  ON devices FOR DELETE
  USING (
    auth.jwt() ->> 'restaurant_id' = restaurant_id::text
    OR auth.role() = 'service_role'
  );

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_devices_updated_at
  BEFORE UPDATE ON devices
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Comments
COMMENT ON TABLE devices IS 'Raspberry Pi devices for ad display and analytics';
COMMENT ON COLUMN devices.device_id IS 'Unique device identifier (e.g., pi5-001)';
COMMENT ON COLUMN devices.description IS 'Human-readable description of the sign location and purpose';
COMMENT ON COLUMN devices.leader_side_name IS 'Customizable name for the leader display (e.g., "Street-facing", "Main Entrance")';
COMMENT ON COLUMN devices.follower_side_name IS 'Customizable name for the follower display (e.g., "Interior", "Back Wall")';
COMMENT ON COLUMN devices.config IS 'Device configuration (camera_index, target_fps, etc.)';
COMMENT ON COLUMN devices.last_heartbeat IS 'Last heartbeat from device';

