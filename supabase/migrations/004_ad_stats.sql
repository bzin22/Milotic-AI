-- Migration 004: Ad Stats materialized view
-- Aggregates engagement metrics by ad variant

CREATE MATERIALIZED VIEW IF NOT EXISTS ad_stats AS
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

-- Create a function to be called by cron or edge function
-- Schedule: every hour
-- In Supabase Dashboard, add cron job:
-- SELECT cron.schedule('refresh-ad-stats', '0 * * * *', 'SELECT refresh_ad_stats()');

-- Create device stats view (real-time, not materialized)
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

-- Comments
COMMENT ON MATERIALIZED VIEW ad_stats IS 'Aggregated engagement metrics per ad variant (refreshed hourly)';
COMMENT ON VIEW device_stats IS 'Real-time device statistics with engagement metrics';

