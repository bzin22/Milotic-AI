-- Migration 003: Device Ads table
-- Tracks ad assignments to devices

CREATE TABLE IF NOT EXISTS device_ads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id UUID REFERENCES devices(id) ON DELETE CASCADE NOT NULL,
  ad_variant_id UUID NOT NULL,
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

-- Row Level Security
ALTER TABLE device_ads ENABLE ROW LEVEL SECURITY;

-- Policy: Device ads viewable by restaurant owner
CREATE POLICY "Device ads viewable by restaurant owner"
  ON device_ads FOR SELECT
  USING (
    device_id IN (
      SELECT id FROM devices 
      WHERE restaurant_id::text = auth.jwt() ->> 'restaurant_id'
    )
    OR auth.role() = 'service_role'
  );

-- Policy: Device ads manageable by restaurant owner
CREATE POLICY "Device ads insertable by restaurant owner"
  ON device_ads FOR INSERT
  WITH CHECK (
    device_id IN (
      SELECT id FROM devices 
      WHERE restaurant_id::text = auth.jwt() ->> 'restaurant_id'
    )
    OR auth.role() = 'service_role'
  );

CREATE POLICY "Device ads updatable by restaurant owner"
  ON device_ads FOR UPDATE
  USING (
    device_id IN (
      SELECT id FROM devices 
      WHERE restaurant_id::text = auth.jwt() ->> 'restaurant_id'
    )
    OR auth.role() = 'service_role'
  );

CREATE POLICY "Device ads deletable by restaurant owner"
  ON device_ads FOR DELETE
  USING (
    device_id IN (
      SELECT id FROM devices 
      WHERE restaurant_id::text = auth.jwt() ->> 'restaurant_id'
    )
    OR auth.role() = 'service_role'
  );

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

