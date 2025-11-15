-- Migration 010: Product Assets table
-- Product images and media

CREATE TABLE IF NOT EXISTS product_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES products(id) ON DELETE CASCADE NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('hero', 'lifestyle', 'ingredient', 'packaging', 'logo')),
  url TEXT NOT NULL,
  thumbnail_url TEXT,
  aspect_ratio TEXT DEFAULT '4:5',
  focal_point_x DOUBLE PRECISION DEFAULT 0.5,
  focal_point_y DOUBLE PRECISION DEFAULT 0.5,
  is_primary BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_product_assets_product ON product_assets(product_id);
CREATE INDEX idx_product_assets_kind ON product_assets(kind);
CREATE INDEX idx_product_assets_primary ON product_assets(product_id, is_primary) WHERE is_primary = true;

-- Unique constraint: only one primary asset per product
CREATE UNIQUE INDEX idx_product_assets_product_primary 
ON product_assets(product_id) 
WHERE is_primary = true;

-- Trigger to update updated_at timestamp
CREATE TRIGGER update_product_assets_updated_at
  BEFORE UPDATE ON product_assets
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to ensure only one primary asset per product
CREATE OR REPLACE FUNCTION ensure_single_primary_asset()
RETURNS TRIGGER AS $$
BEGIN
  -- If setting is_primary to true, unset other primary assets for this product
  IF NEW.is_primary = true THEN
    UPDATE product_assets 
    SET is_primary = false
    WHERE product_id = NEW.product_id 
      AND id != NEW.id 
      AND is_primary = true;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER ensure_single_primary_asset_trigger
  BEFORE INSERT OR UPDATE ON product_assets
  FOR EACH ROW
  WHEN (NEW.is_primary = true)
  EXECUTE FUNCTION ensure_single_primary_asset();

-- Comments
COMMENT ON TABLE product_assets IS 'Product images and media assets';
COMMENT ON COLUMN product_assets.kind IS 'Asset type: hero, lifestyle, ingredient, packaging, or logo';
COMMENT ON COLUMN product_assets.focal_point_x IS 'Focal point X coordinate (0.0 to 1.0)';
COMMENT ON COLUMN product_assets.focal_point_y IS 'Focal point Y coordinate (0.0 to 1.0)';

