-- Migration 013: Location Deployments table
-- Ad deployment tracking per location

CREATE TABLE IF NOT EXISTS location_deployments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id UUID REFERENCES locations(id) ON DELETE CASCADE NOT NULL,
  ad_variant_id UUID REFERENCES ad_variants(id) ON DELETE CASCADE NOT NULL,
  deployed_at TIMESTAMPTZ DEFAULT now(),
  undeployed_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT true,
  performance JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_location_deployments_location ON location_deployments(location_id);
CREATE INDEX idx_location_deployments_ad_variant ON location_deployments(ad_variant_id);
CREATE INDEX idx_location_deployments_active ON location_deployments(is_active) WHERE is_active = true;
CREATE INDEX idx_location_deployments_deployed_at ON location_deployments(deployed_at DESC);

-- Trigger to update updated_at timestamp
CREATE TRIGGER update_location_deployments_updated_at
  BEFORE UPDATE ON location_deployments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Comments
COMMENT ON TABLE location_deployments IS 'Ad variant deployments to specific locations';
COMMENT ON COLUMN location_deployments.performance IS 'Deployment-specific performance metrics (views, scans, conversions, dwellTime, deviceCount)';
COMMENT ON COLUMN location_deployments.is_active IS 'Whether this deployment is currently active';

