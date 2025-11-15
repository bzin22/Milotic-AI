-- Migration 010: Metadata Tables
-- Nearby events, waitlist, and style references

-- ============================================================================
-- NEARBY EVENTS TABLE
-- ============================================================================

CREATE TABLE nearby_events (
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

-- ============================================================================
-- WAITLIST TABLE
-- ============================================================================

CREATE TABLE waitlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  company TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_waitlist_email ON waitlist(email);
CREATE INDEX idx_waitlist_created_at ON waitlist(created_at DESC);

-- Comments
COMMENT ON TABLE waitlist IS 'Waitlist signups for the Reframe platform';
COMMENT ON COLUMN waitlist.email IS 'Contact email (unique)';
COMMENT ON COLUMN waitlist.name IS 'Optional contact name';
COMMENT ON COLUMN waitlist.company IS 'Optional company name';

-- ============================================================================
-- STYLE REFERENCES TABLE
-- ============================================================================

CREATE TABLE style_references (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_brand_id UUID REFERENCES store_brands(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT NOT NULL,
  thumbnail_url TEXT,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_style_references_store_brand ON style_references(store_brand_id);
CREATE INDEX idx_style_references_tags ON style_references USING GIN(tags);

-- Trigger to update updated_at timestamp
CREATE TRIGGER update_style_references_updated_at
  BEFORE UPDATE ON style_references
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Comments
COMMENT ON TABLE style_references IS 'User-uploaded style reference images for guiding ad generation';
COMMENT ON COLUMN style_references.name IS 'User-provided name for the style reference';
COMMENT ON COLUMN style_references.description IS 'Optional description of the style';
COMMENT ON COLUMN style_references.image_url IS 'URL to the full-size style reference image in Supabase Storage';
COMMENT ON COLUMN style_references.thumbnail_url IS 'URL to thumbnail version for faster loading';
COMMENT ON COLUMN style_references.tags IS 'Tags for filtering and organization';

-- ============================================================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================================================

-- Nearby Events - readable by authenticated users
ALTER TABLE nearby_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read nearby events"
  ON nearby_events
  FOR SELECT
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Super admins can manage nearby events"
  ON nearby_events
  FOR ALL
  USING (is_super_admin())
  WITH CHECK (is_super_admin());

-- Waitlist - public insert only
ALTER TABLE waitlist ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can join waitlist"
  ON waitlist
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Waitlist data is not publicly readable"
  ON waitlist
  FOR SELECT
  USING (false);

CREATE POLICY "Super admins can read waitlist"
  ON waitlist
  FOR SELECT
  USING (is_super_admin());

-- Style References - store brand scoped
ALTER TABLE style_references ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read store brand style references"
  ON style_references
  FOR SELECT
  USING (
    current_user_store_brand_id() = store_brand_id
    OR is_super_admin()
  );

CREATE POLICY "Users can manage store brand style references"
  ON style_references
  FOR ALL
  USING (
    current_user_store_brand_id() = store_brand_id
    OR is_super_admin()
  )
  WITH CHECK (
    current_user_store_brand_id() = store_brand_id
    OR is_super_admin()
  );

