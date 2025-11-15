-- Migration 008: Engagement Events and Analytics
-- Person detection and gaze tracking events from Pi devices

-- ============================================================================
-- ENGAGEMENT EVENTS TABLE
-- ============================================================================

CREATE TABLE engagement_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id UUID REFERENCES devices(id) ON DELETE CASCADE NOT NULL,
  ad_variant_id UUID REFERENCES ad_variants(id) ON DELETE SET NULL,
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

-- Comments
COMMENT ON TABLE engagement_events IS 'Person detection and gaze tracking events from Pi devices';
COMMENT ON COLUMN engagement_events.event_type IS 'Type of event: impression_start, impression_end, gaze_event, heartbeat';
COMMENT ON COLUMN engagement_events.person_count IS 'Number of people detected in frame';
COMMENT ON COLUMN engagement_events.looking_count IS 'Number of people looking at screen';
COMMENT ON COLUMN engagement_events.duration_ms IS 'Duration of impression (for impression_end events)';
COMMENT ON COLUMN engagement_events.recorded_at IS 'Timestamp when event occurred (device time)';
COMMENT ON COLUMN engagement_events.created_at IS 'Timestamp when event was inserted into database';

-- ============================================================================
-- AD STATS MATERIALIZED VIEW
-- ============================================================================

CREATE MATERIALIZED VIEW ad_stats AS
SELECT
  ad_variant_id,
  COUNT(*) FILTER (WHERE event_type = 'impression_start') AS impressions,
  AVG(duration_ms) FILTER (WHERE event_type = 'impression_end' AND duration_ms IS NOT NULL) AS avg_duration_ms,
  SUM(person_count) AS total_persons,
  SUM(looking_count) AS total_looking,
  CASE
    WHEN SUM(person_count) > 0 THEN (SUM(looking_count)::FLOAT / SUM(person_count) * 100)
    ELSE 0
  END AS engagement_rate,
  MAX(recorded_at) AS last_event_at,
  MIN(recorded_at) AS first_event_at,
  COUNT(DISTINCT device_id) AS unique_devices,
  COUNT(DISTINCT session_id) AS unique_sessions
FROM engagement_events
WHERE ad_variant_id IS NOT NULL
GROUP BY ad_variant_id;

-- Unique index for refresh
CREATE UNIQUE INDEX idx_ad_stats_variant ON ad_stats(ad_variant_id);

-- Function to refresh ad stats
CREATE OR REPLACE FUNCTION refresh_ad_stats()
RETURNS void AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY ad_stats;
END;
$$ LANGUAGE plpgsql;

COMMENT ON MATERIALIZED VIEW ad_stats IS 'Aggregated engagement metrics per ad variant (refresh via refresh_ad_stats())';

-- ============================================================================
-- DEVICE STATS VIEW
-- ============================================================================

CREATE OR REPLACE VIEW device_stats AS
SELECT
  d.id AS device_id,
  d.device_id AS device_code,
  d.name AS device_name,
  COUNT(e.id) FILTER (WHERE e.event_type = 'impression_start' AND e.recorded_at > now() - interval '24 hours') AS today_impressions,
  AVG(e.person_count) FILTER (WHERE e.recorded_at > now() - interval '1 hour') AS current_viewers,
  AVG(CASE WHEN e.person_count > 0 THEN (e.looking_count::FLOAT / e.person_count * 100) ELSE 0 END) 
    FILTER (WHERE e.recorded_at > now() - interval '24 hours') AS avg_engagement_rate,
  MAX(e.recorded_at) AS last_event_at,
  d.last_heartbeat
FROM devices d
LEFT JOIN engagement_events e ON e.device_id = d.id
GROUP BY d.id, d.device_id, d.name, d.last_heartbeat;

COMMENT ON VIEW device_stats IS 'Real-time device statistics with engagement metrics';

-- ============================================================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================================================

ALTER TABLE engagement_events ENABLE ROW LEVEL SECURITY;

-- Policy: Events insertable by anyone (devices need to insert)
-- Note: In production, use device-specific API keys with restricted permissions
CREATE POLICY "Events insertable by devices"
  ON engagement_events FOR INSERT
  WITH CHECK (true);

-- Policy: Events viewable by store brand owners
CREATE POLICY "Events viewable by store brand owners"
  ON engagement_events FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM devices
      WHERE devices.id = engagement_events.device_id
      AND (current_user_store_brand_id() = devices.store_brand_id OR is_super_admin())
    )
  );

-- Policy: Service role can manage events (for maintenance)
CREATE POLICY "Service role can manage events"
  ON engagement_events FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

