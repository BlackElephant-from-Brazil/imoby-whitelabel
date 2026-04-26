-- 20260426000007_init_storage_buckets.sql

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'properties', 'properties', true, 10485760,
    ARRAY['image/jpeg','image/png','image/webp','image/avif']
  ),
  (
    'site', 'site', true, 5242880,
    ARRAY['image/jpeg','image/png','image/webp','image/avif','image/x-icon','image/vnd.microsoft.icon']
  )
ON CONFLICT (id) DO NOTHING;

-- Public read access for both buckets
CREATE POLICY "public_read_properties_bucket"
  ON storage.objects FOR SELECT TO anon
  USING (bucket_id = 'properties');

CREATE POLICY "public_read_site_bucket"
  ON storage.objects FOR SELECT TO anon
  USING (bucket_id = 'site');

-- Writes only via service_role (no policy for anon writes)
