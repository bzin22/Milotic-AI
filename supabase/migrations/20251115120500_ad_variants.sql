-- Migration 006: Ad Variants
-- Generated ad content with contextual triggers

CREATE TABLE ad_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_brand_id UUID REFERENCES store_brands(id) ON DELETE CASCADE NOT NULL,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE NOT NULL,
  headline TEXT NOT NULL,
  body_text TEXT NOT NULL,
  cta TEXT NOT NULL,
  image_url TEXT NOT NULL,
  image_description TEXT NOT NULL,
  background_color TEXT NOT NULL,
  font_color TEXT NOT NULL,
  cover_asset_id UUID REFERENCES product_assets(id) ON DELETE SET NULL,
  triggers JSONB DEFAULT '{}',
  rationale TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('draft', 'published', 'live', 'scheduled', 'archived')),
  performance JSONB DEFAULT '{}',
  priority INTEGER DEFAULT 5,
  scheduled_for TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_ad_variants_store_brand ON ad_variants(store_brand_id);
CREATE INDEX idx_ad_variants_product ON ad_variants(product_id);
CREATE INDEX idx_ad_variants_status ON ad_variants(status);
CREATE INDEX idx_ad_variants_scheduled ON ad_variants(scheduled_for) WHERE scheduled_for IS NOT NULL;
CREATE INDEX idx_ad_variants_priority ON ad_variants(priority DESC);
CREATE INDEX idx_ad_variants_triggers ON ad_variants USING GIN(triggers);

-- Trigger to update updated_at timestamp
CREATE TRIGGER update_ad_variants_updated_at
  BEFORE UPDATE ON ad_variants
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Comments
COMMENT ON TABLE ad_variants IS 'Generated ad content with contextual targeting';
COMMENT ON COLUMN ad_variants.triggers IS 'Contextual triggers (weather, temperature, timeOfDay, audience, etc.)';
COMMENT ON COLUMN ad_variants.performance IS 'Performance metrics (views, scans, conversions, dwellTime)';
COMMENT ON COLUMN ad_variants.status IS 'Variant status: draft, published, live, scheduled, or archived';
COMMENT ON COLUMN ad_variants.priority IS 'Priority for display (higher = more important)';

-- ============================================================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================================================

ALTER TABLE ad_variants ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read ad variants from their store brand
CREATE POLICY "Users can read store brand ad variants"
  ON ad_variants
  FOR SELECT
  USING (
    current_user_store_brand_id() = store_brand_id
    OR is_super_admin()
  );

-- Policy: Users can manage ad variants from their store brand
CREATE POLICY "Users can manage store brand ad variants"
  ON ad_variants
  FOR ALL
  USING (
    current_user_store_brand_id() = store_brand_id
    OR is_super_admin()
  )
  WITH CHECK (
    current_user_store_brand_id() = store_brand_id
    OR is_super_admin()
  );

