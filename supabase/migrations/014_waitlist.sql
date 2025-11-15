-- Migration 014: Waitlist table
-- Track waitlist signups for the Reframe platform

CREATE TABLE IF NOT EXISTS waitlist (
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

