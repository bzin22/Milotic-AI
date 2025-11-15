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

-- Create restaurant-assets bucket for restaurant-uploaded content
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'restaurant-assets',
  'restaurant-assets',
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
-- STORAGE POLICIES - restaurant-assets bucket
-- ============================================================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Restaurant assets publicly readable" ON storage.objects;
DROP POLICY IF EXISTS "Restaurant assets uploadable by authenticated users" ON storage.objects;
DROP POLICY IF EXISTS "Restaurant assets updatable by authenticated users" ON storage.objects;
DROP POLICY IF EXISTS "Restaurant assets deletable by authenticated users" ON storage.objects;

-- Restaurant assets readable by public (for displaying ads)
CREATE POLICY "Restaurant assets publicly readable"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'restaurant-assets');

-- Restaurant assets uploadable by authenticated users
CREATE POLICY "Restaurant assets uploadable by authenticated users"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'restaurant-assets'
    AND auth.uid() IS NOT NULL
  );

-- Restaurant assets updatable by authenticated users
CREATE POLICY "Restaurant assets updatable by authenticated users"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'restaurant-assets'
    AND auth.uid() IS NOT NULL
  );

-- Restaurant assets deletable by authenticated users
CREATE POLICY "Restaurant assets deletable by authenticated users"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'restaurant-assets'
    AND auth.uid() IS NOT NULL
  );

