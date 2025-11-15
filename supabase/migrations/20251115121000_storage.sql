-- Migration 011: Storage Setup
-- Configure storage buckets and policies

-- ============================================================================
-- STORAGE BUCKETS
-- ============================================================================

-- Create device-media bucket for device uploads (screenshots, debug images, etc.)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'device-media',
  'device-media',
  true,
  52428800, -- 50MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'video/mp4']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Create store-brand-assets bucket for brand-uploaded content
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'store-brand-assets',
  'store-brand-assets',
  true,
  104857600, -- 100MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- ============================================================================
-- STORAGE POLICIES - device-media bucket
-- ============================================================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Device media readable by authenticated users" ON storage.objects;
DROP POLICY IF EXISTS "Device media uploadable by authenticated users" ON storage.objects;
DROP POLICY IF EXISTS "Device media updatable by authenticated users" ON storage.objects;
DROP POLICY IF EXISTS "Device media deletable by authenticated users" ON storage.objects;

-- Device media readable by authenticated users
CREATE POLICY "Device media readable by authenticated users"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'device-media'
    AND auth.uid() IS NOT NULL
  );

-- Device media uploadable by authenticated users and service role
CREATE POLICY "Device media uploadable by authenticated users"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'device-media'
    AND (auth.uid() IS NOT NULL OR auth.role() = 'service_role')
  );

-- Device media updatable by authenticated users
CREATE POLICY "Device media updatable by authenticated users"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'device-media'
    AND auth.uid() IS NOT NULL
  );

-- Device media deletable by authenticated users
CREATE POLICY "Device media deletable by authenticated users"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'device-media'
    AND (auth.uid() IS NOT NULL OR auth.role() = 'service_role')
  );

-- ============================================================================
-- STORAGE POLICIES - store-brand-assets bucket
-- ============================================================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Store brand assets publicly readable" ON storage.objects;
DROP POLICY IF EXISTS "Store brand assets uploadable by authenticated users" ON storage.objects;
DROP POLICY IF EXISTS "Store brand assets updatable by authenticated users" ON storage.objects;
DROP POLICY IF EXISTS "Store brand assets deletable by authenticated users" ON storage.objects;

-- Store brand assets readable by public (for displaying ads)
CREATE POLICY "Store brand assets publicly readable"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'store-brand-assets');

-- Store brand assets uploadable by authenticated users
CREATE POLICY "Store brand assets uploadable by authenticated users"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'store-brand-assets'
    AND auth.uid() IS NOT NULL
  );

-- Store brand assets updatable by authenticated users
CREATE POLICY "Store brand assets updatable by authenticated users"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'store-brand-assets'
    AND auth.uid() IS NOT NULL
  );

-- Store brand assets deletable by authenticated users
CREATE POLICY "Store brand assets deletable by authenticated users"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'store-brand-assets'
    AND auth.uid() IS NOT NULL
  );

