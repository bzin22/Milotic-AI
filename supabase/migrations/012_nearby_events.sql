-- Migration 012: Nearby Events table
-- Events affecting foot traffic and ad performance

CREATE TABLE IF NOT EXISTS nearby_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  event_type TEXT NOT NULL CHECK (event_type IN ('market-day', 'concert', 'sports-game', 'festival', 'holiday', 'rush-hour', 'community', 'conference', 'cultural')),
  venue TEXT NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  distance_miles DOUBLE PRECISION,
  source TEXT DEFAULT 'manual' CHECK (source IN ('manual', 'ticketmaster', 'eventbrite', 'other')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_nearby_events_type ON nearby_events(event_type);
CREATE INDEX idx_nearby_events_starts_at ON nearby_events(starts_at);
CREATE INDEX idx_nearby_events_coords ON nearby_events(latitude, longitude);
CREATE INDEX idx_nearby_events_source ON nearby_events(source);

-- Trigger to update updated_at timestamp
CREATE TRIGGER update_nearby_events_updated_at
  BEFORE UPDATE ON nearby_events
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Comments
COMMENT ON TABLE nearby_events IS 'Events that may affect foot traffic and ad performance';
COMMENT ON COLUMN nearby_events.event_type IS 'Type of event (market-day, concert, sports-game, etc.)';
COMMENT ON COLUMN nearby_events.distance_miles IS 'Distance from location in miles';
COMMENT ON COLUMN nearby_events.source IS 'Event data source';

