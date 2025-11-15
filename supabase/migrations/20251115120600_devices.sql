-- Migration 007: Devices and Device Ads
-- Raspberry Pi devices and their ad assignments

-- ============================================================================
-- DEVICES TABLE
-- ============================================================================

CREATE TABLE devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  leader_side_name TEXT DEFAULT 'Leader Display',
  follower_side_name TEXT DEFAULT 'Follower Display',
  location_id UUID REFERENCES locations(id) ON DELETE SET NULL,
  store_brand_id UUID REFERENCES store_brands(id) ON DELETE SET NULL,
  is_active BOOLEAN DEFAULT true,
  last_heartbeat TIMESTAMPTZ,
  config JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_devices_store_brand ON devices(store_brand_id);
CREATE INDEX idx_devices_location ON devices(location_id);
CREATE INDEX idx_devices_device_id ON devices(device_id);
CREATE INDEX idx_devices_active ON devices(is_active) WHERE is_active = true;

-- Trigger to update updated_at timestamp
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

-- ============================================================================
-- DEVICE ADS TABLE
-- ============================================================================

CREATE TABLE device_ads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id UUID REFERENCES devices(id) ON DELETE CASCADE NOT NULL,
  ad_variant_id UUID REFERENCES ad_variants(id) ON DELETE CASCADE NOT NULL,
  face TEXT DEFAULT 'leader' CHECK (face IN ('leader', 'follower')),
  is_current BOOLEAN DEFAULT false,
  deployed_at TIMESTAMPTZ DEFAULT now(),
  undeployed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_device_ads_device ON device_ads(device_id);
CREATE INDEX idx_device_ads_variant ON device_ads(ad_variant_id);
CREATE INDEX idx_device_ads_current ON device_ads(device_id, face, is_current) WHERE is_current = true;
CREATE INDEX idx_device_ads_deployed ON device_ads(deployed_at DESC);

-- Unique constraint: only one current ad per device per face
CREATE UNIQUE INDEX idx_device_ads_device_face_current 
ON device_ads(device_id, face) 
WHERE is_current = true;

-- Function to ensure only one current ad per device per face
CREATE OR REPLACE FUNCTION ensure_single_current_ad()
RETURNS TRIGGER AS $$
BEGIN
  -- If setting is_current to true, unset other current ads for this device+face
  IF NEW.is_current = true THEN
    UPDATE device_ads 
    SET is_current = false, undeployed_at = now()
    WHERE device_id = NEW.device_id 
      AND face = NEW.face
      AND id != NEW.id 
      AND is_current = true;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER ensure_single_current_ad_trigger
  BEFORE INSERT OR UPDATE ON device_ads
  FOR EACH ROW
  WHEN (NEW.is_current = true)
  EXECUTE FUNCTION ensure_single_current_ad();

-- Comments
COMMENT ON TABLE device_ads IS 'Ad assignments to devices';
COMMENT ON COLUMN device_ads.face IS 'Which face of the sign this ad is deployed to: leader or follower';
COMMENT ON COLUMN device_ads.is_current IS 'Whether this ad is currently displayed on the device face';
COMMENT ON COLUMN device_ads.deployed_at IS 'When the ad was deployed to the device';
COMMENT ON COLUMN device_ads.undeployed_at IS 'When the ad was removed from the device';

-- ============================================================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================================================

ALTER TABLE devices ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read devices from their store brand locations
CREATE POLICY "Users can read store brand devices"
  ON devices
  FOR SELECT
  USING (
    current_user_store_brand_id() = store_brand_id
    OR is_super_admin()
  );

-- Policy: Super admins can manage all devices
CREATE POLICY "Super admins can manage devices"
  ON devices
  FOR ALL
  USING (is_super_admin())
  WITH CHECK (is_super_admin());

-- Policy: Service role can insert/update devices (for device registration)
CREATE POLICY "Service role can manage devices"
  ON devices
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- Device Ads
ALTER TABLE device_ads ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read device ads for their store brand
CREATE POLICY "Users can read store brand device ads"
  ON device_ads
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM devices
      WHERE devices.id = device_ads.device_id
      AND (current_user_store_brand_id() = devices.store_brand_id OR is_super_admin())
    )
  );

-- Policy: Users can manage device ads for their store brand
CREATE POLICY "Users can manage store brand device ads"
  ON device_ads
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM devices
      WHERE devices.id = device_ads.device_id
      AND (current_user_store_brand_id() = devices.store_brand_id OR is_super_admin())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM devices
      WHERE devices.id = device_ads.device_id
      AND (current_user_store_brand_id() = devices.store_brand_id OR is_super_admin())
    )
  );

-- Policy: Service role can manage device ads
CREATE POLICY "Service role can manage device ads"
  ON device_ads
  FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

