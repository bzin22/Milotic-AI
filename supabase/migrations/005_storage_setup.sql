-- Migration 005: Storage bucket setup for device media
-- Note: This is informational. Storage buckets are typically created via Supabase Dashboard.

-- Create storage bucket for device media (run in Supabase Dashboard SQL editor)
-- INSERT INTO storage.buckets (id, name, public) 
-- VALUES ('device-media', 'device-media', true)
-- ON CONFLICT (id) DO NOTHING;

-- Storage policies for device media
-- CREATE POLICY "Device media readable by authenticated users"
--   ON storage.objects FOR SELECT
--   USING (bucket_id = 'device-media' AND auth.role() = 'authenticated');

-- CREATE POLICY "Device media uploadable by authenticated users"
--   ON storage.objects FOR INSERT
--   WITH CHECK (bucket_id = 'device-media' AND auth.role() = 'authenticated');

-- CREATE POLICY "Device media updatable by authenticated users"
--   ON storage.objects FOR UPDATE
--   USING (bucket_id = 'device-media' AND auth.role() = 'authenticated');

-- CREATE POLICY "Device media deletable by authenticated users"
--   ON storage.objects FOR DELETE
--   USING (bucket_id = 'device-media' AND auth.role() = 'authenticated');

-- Instructions for setup:
-- 1. Go to Supabase Dashboard > Storage
-- 2. Create new bucket named "device-media"
-- 3. Set public to true
-- 4. Add RLS policies as shown above

-- Note: Cannot add schema comments without owner permissions
-- COMMENT ON SCHEMA storage IS 'Supabase storage schema for media files';

