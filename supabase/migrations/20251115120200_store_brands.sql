-- Migration 003: Store brand tables
-- Store brand/brand information plus membership helpers

CREATE TABLE store_brands (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  brand_name TEXT NOT NULL,
  logo_url TEXT,
  owner_id UUID REFERENCES users(id) ON DELETE SET NULL,
  is_active BOOLEAN DEFAULT true,
  settings JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE store_brand_admins (
  store_brand_id UUID NOT NULL REFERENCES store_brands(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('store-brand-owner', 'store-brand-admin', 'super-admin')),
  is_primary_owner BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (store_brand_id, user_id)
);

-- Indexes for performance
CREATE INDEX idx_store_brands_owner ON store_brands(owner_id);
CREATE INDEX idx_store_brands_active ON store_brands(is_active) WHERE is_active = true;
CREATE INDEX idx_store_brands_brand_name ON store_brands(brand_name);
CREATE INDEX idx_store_brand_admins_user ON store_brand_admins(user_id);
CREATE UNIQUE INDEX idx_store_brand_admins_primary_owner
  ON store_brand_admins(store_brand_id)
  WHERE is_primary_owner = true;

-- Trigger to update updated_at timestamp
CREATE TRIGGER update_store_brands_updated_at
  BEFORE UPDATE ON store_brands
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Add foreign key constraint to users table (now that store_brands exists)
ALTER TABLE users
  ADD CONSTRAINT fk_users_store_brand
  FOREIGN KEY (store_brand_id)
  REFERENCES store_brands(id)
  ON DELETE SET NULL;

-- Comments
COMMENT ON TABLE store_brands IS 'Store brands and their settings';
COMMENT ON COLUMN store_brands.brand_name IS 'Public-facing brand name';
COMMENT ON COLUMN store_brands.settings IS 'Store brand settings (primaryColor, timezone, currency)';
COMMENT ON TABLE store_brand_admins IS 'Membership table that maps store brand admins/owners (one brand can have many super-admins)';

-- ============================================================================
-- MEMBERSHIP MANAGEMENT FUNCTION
-- ============================================================================

CREATE OR REPLACE FUNCTION create_store_brand_with_owner(
  p_owner_id UUID,
  p_name TEXT,
  p_brand_name TEXT,
  p_logo_url TEXT DEFAULT NULL,
  p_settings JSONB DEFAULT NULL
)
RETURNS store_brands
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  v_store_brand store_brands;
BEGIN
  IF p_owner_id IS NULL THEN
    RAISE EXCEPTION 'Owner id is required';
  END IF;

  INSERT INTO store_brands (name, brand_name, logo_url, owner_id, settings)
  VALUES (
    p_name,
    p_brand_name,
    p_logo_url,
    p_owner_id,
    COALESCE(p_settings, '{}'::jsonb)
  )
  RETURNING * INTO v_store_brand;

  UPDATE users
  SET store_brand_id = v_store_brand.id,
      updated_at = now()
  WHERE id = p_owner_id;

  INSERT INTO store_brand_admins (store_brand_id, user_id, role, is_primary_owner)
  VALUES (v_store_brand.id, p_owner_id, 'store-brand-owner', true)
  ON CONFLICT (store_brand_id, user_id) DO UPDATE
  SET role = EXCLUDED.role,
      is_primary_owner = EXCLUDED.is_primary_owner;

  RETURN v_store_brand;
END;
$$;

GRANT EXECUTE ON FUNCTION create_store_brand_with_owner(UUID, TEXT, TEXT, TEXT, JSONB) TO authenticated;

COMMENT ON FUNCTION create_store_brand_with_owner IS 'Creates a new store_brand row, updates the owner user profile, and ensures membership entry';

-- ============================================================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================================================

ALTER TABLE store_brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_brand_admins ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own store brand
CREATE POLICY "Users can read own store brand"
  ON store_brands
  FOR SELECT
  USING (
    current_user_store_brand_id() = id
    OR is_super_admin()
  );

-- Policy: Store brand admins can update their store brand
CREATE POLICY "Store brand admins can update own store brand"
  ON store_brands
  FOR UPDATE
  USING (
    current_user_store_brand_id() = id
    OR is_super_admin()
  );

-- Policy: Store brand creation is handled via RPC; block direct inserts
CREATE POLICY "Direct store brand inserts disabled"
  ON store_brands
  FOR INSERT
  TO authenticated
  WITH CHECK (false);

-- Policy: Super admins can delete store brands
CREATE POLICY "Super admins can delete store brands"
  ON store_brands
  FOR DELETE
  USING (is_super_admin());

-- Policy: Users can view store brand admin memberships for their brand
CREATE POLICY "Users can read store brand admins"
  ON store_brand_admins
  FOR SELECT
  USING (
    current_user_store_brand_id() = store_brand_id
    OR is_super_admin()
  );

-- Policy: Store brand admins can manage memberships for their brand
CREATE POLICY "Store brand admins can manage memberships"
  ON store_brand_admins
  FOR ALL
  USING (
    current_user_store_brand_id() = store_brand_id
    OR is_super_admin()
  )
  WITH CHECK (
    current_user_store_brand_id() = store_brand_id
    OR is_super_admin()
  );
