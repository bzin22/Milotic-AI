-- Migration 002: Engagement Events table
-- Stores person detection and gaze tracking events from Pi devices

CREATE TABLE IF NOT EXISTS engagement_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id UUID REFERENCES devices(id) ON DELETE CASCADE NOT NULL,
  ad_variant_id UUID,
  event_type TEXT NOT NULL CHECK (event_type IN ('impression_start', 'impression_end', 'gaze_event', 'heartbeat')),
  person_count INT DEFAULT 0 CHECK (person_count >= 0),
  looking_count INT DEFAULT 0 CHECK (looking_count >= 0),
  duration_ms INT CHECK (duration_ms >= 0),
  session_id UUID,
  metadata JSONB DEFAULT '{}',
  recorded_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_events_device ON engagement_events(device_id, recorded_at DESC);
CREATE INDEX idx_events_ad ON engagement_events(ad_variant_id, recorded_at DESC);
CREATE INDEX idx_events_type ON engagement_events(event_type);
CREATE INDEX idx_events_recorded_at ON engagement_events(recorded_at DESC);
CREATE INDEX idx_events_session ON engagement_events(session_id);

-- Row Level Security
ALTER TABLE engagement_events ENABLE ROW LEVEL SECURITY;

-- Policy: Events insertable by anyone (device inserts)
-- Note: In production, use device-specific API keys with restricted permissions
CREATE POLICY "Events insertable by device"
  ON engagement_events FOR INSERT
  WITH CHECK (true);

-- Policy: Events viewable by restaurant owner
CREATE POLICY "Events viewable by restaurant owner"
  ON engagement_events FOR SELECT
  USING (
    device_id IN (
      SELECT id FROM devices 
      WHERE restaurant_id::text = auth.jwt() ->> 'restaurant_id'
    )
    OR auth.role() = 'service_role'
  );

-- Policy: Events deletable by service role only (for maintenance)
CREATE POLICY "Events deletable by service role"
  ON engagement_events FOR DELETE
  USING (auth.role() = 'service_role');

-- Partitioning setup for large-scale deployments (optional)
-- Partition by month for better query performance
-- CREATE TABLE engagement_events_2025_01 PARTITION OF engagement_events
--   FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');

-- Comments
COMMENT ON TABLE engagement_events IS 'Person detection and gaze tracking events from Pi devices';
COMMENT ON COLUMN engagement_events.event_type IS 'Type of event: impression_start, impression_end, gaze_event, heartbeat';
COMMENT ON COLUMN engagement_events.person_count IS 'Number of people detected in frame';
COMMENT ON COLUMN engagement_events.looking_count IS 'Number of people looking at screen';
COMMENT ON COLUMN engagement_events.duration_ms IS 'Duration of impression (for impression_end events)';
COMMENT ON COLUMN engagement_events.recorded_at IS 'Timestamp when event occurred (device time)';
COMMENT ON COLUMN engagement_events.created_at IS 'Timestamp when event was inserted into database';

