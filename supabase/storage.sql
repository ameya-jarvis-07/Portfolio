-- ==============================================================================
-- SUPABASE STORAGE: Public Bucket & Policies for portfolio-assets
-- Run this in your Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)
-- ==============================================================================

-- 1. Create the 'portfolio-assets' public storage bucket if not already created
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'portfolio-assets',
    'portfolio-assets',
    true,
    52428800, -- 50MB file size limit
    ARRAY[
        'image/png',
        'image/jpeg',
        'image/webp',
        'image/svg+xml',
        'image/gif',
        'application/pdf'
    ]
)
ON CONFLICT (id) DO UPDATE SET
    public = true,
    file_size_limit = 52428800;

-- 2. Allow public read access to all objects in portfolio-assets
DROP POLICY IF EXISTS "Public read access for portfolio-assets" ON storage.objects;
CREATE POLICY "Public read access for portfolio-assets"
ON storage.objects FOR SELECT
USING (bucket_id = 'portfolio-assets');

-- 3. Allow authenticated users to upload, update, and delete objects
DROP POLICY IF EXISTS "Authenticated users can upload to portfolio-assets" ON storage.objects;
CREATE POLICY "Authenticated users can upload to portfolio-assets"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'portfolio-assets');

DROP POLICY IF EXISTS "Authenticated users can update portfolio-assets" ON storage.objects;
CREATE POLICY "Authenticated users can update portfolio-assets"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'portfolio-assets');

DROP POLICY IF EXISTS "Authenticated users can delete from portfolio-assets" ON storage.objects;
CREATE POLICY "Authenticated users can delete from portfolio-assets"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'portfolio-assets');
