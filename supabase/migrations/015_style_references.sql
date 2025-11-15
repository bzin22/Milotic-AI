-- Migration 015: Style References table
-- User-uploaded style reference images for ad generation

CREATE TABLE IF NOT EXISTS style_references (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT NOT NULL,
  thumbnail_url TEXT,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_style_references_restaurant ON style_references(restaurant_id);
CREATE INDEX idx_style_references_tags ON style_references USING GIN(tags);

-- Trigger to update updated_at timestamp
CREATE TRIGGER update_style_references_updated_at
  BEFORE UPDATE ON style_references
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) policies
ALTER TABLE style_references ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view style references for their restaurant
CREATE POLICY style_references_select_policy ON style_references
  FOR SELECT
  USING (
    restaurant_id IN (
      SELECT restaurant_id FROM users WHERE id = auth.uid()
    )
  );

-- Policy: Users can insert style references for their restaurant
CREATE POLICY style_references_insert_policy ON style_references
  FOR INSERT
  WITH CHECK (
    restaurant_id IN (
      SELECT restaurant_id FROM users WHERE id = auth.uid()
    )
  );

-- Policy: Users can update style references for their restaurant
CREATE POLICY style_references_update_policy ON style_references
  FOR UPDATE
  USING (
    restaurant_id IN (
      SELECT restaurant_id FROM users WHERE id = auth.uid()
    )
  );

-- Policy: Users can delete style references for their restaurant
CREATE POLICY style_references_delete_policy ON style_references
  FOR DELETE
  USING (
    restaurant_id IN (
      SELECT restaurant_id FROM users WHERE id = auth.uid()
    )
  );

-- Comments
COMMENT ON TABLE style_references IS 'User-uploaded style reference images for guiding ad generation';
COMMENT ON COLUMN style_references.name IS 'User-provided name for the style reference';
COMMENT ON COLUMN style_references.description IS 'Optional description of the style';
COMMENT ON COLUMN style_references.image_url IS 'URL to the full-size style reference image in Supabase Storage';
COMMENT ON COLUMN style_references.thumbnail_url IS 'URL to thumbnail version for faster loading';
COMMENT ON COLUMN style_references.tags IS 'Tags for filtering and organization';

