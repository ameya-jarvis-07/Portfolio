-- ==============================================================================
-- SUPABASE SCHEMA: Portfolio CMS Granular Relational Tables
-- Run this script in your Supabase SQL Editor (Dashboard -> SQL Editor -> New Query)
-- ==============================================================================

-- 1. Site Settings Table
CREATE TABLE IF NOT EXISTS public.site_settings (
    id INT PRIMARY KEY DEFAULT 1,
    brand TEXT NOT NULL DEFAULT 'JARVIS',
    owner_name TEXT NOT NULL DEFAULT 'Ameya Ramteke',
    role TEXT NOT NULL DEFAULT 'AI · Data · Web',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2. Hero Section Table
CREATE TABLE IF NOT EXISTS public.hero_section (
    id INT PRIMARY KEY DEFAULT 1,
    eyebrow TEXT DEFAULT 'AI & Data Science',
    name TEXT DEFAULT 'Ameya Ramteke',
    title TEXT DEFAULT 'AI & DS Engineer',
    subtitle TEXT DEFAULT 'Building intelligent solutions with Python, Machine Learning, and Cloud Architecture.',
    image TEXT DEFAULT '/Assets/image.webp',
    resume_url TEXT DEFAULT '/Assets/Resume.pdf',
    primary_button_label TEXT DEFAULT 'View Projects',
    secondary_button_label TEXT DEFAULT 'Download Resume',
    highlights TEXT[] DEFAULT ARRAY['AI and data analysis focus', 'Cloud architecture and full-stack builds', 'Open to internships and collaborations'],
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. Hero Stats Table
CREATE TABLE IF NOT EXISTS public.hero_stats (
    id TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    label TEXT NOT NULL,
    order_index INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4. About Section Table
CREATE TABLE IF NOT EXISTS public.about_section (
    id INT PRIMARY KEY DEFAULT 1,
    profile_name TEXT DEFAULT 'Ameya Ramteke',
    profile_title TEXT DEFAULT 'AI & Data Science Engineer',
    bio TEXT DEFAULT 'AI/DS engineer building ML pipelines, data products, and cloud-native apps that ship fast.',
    location TEXT DEFAULT 'Nagpur, India',
    availability TEXT DEFAULT 'Open to work',
    technical_focus TEXT DEFAULT 'Focused on AI/ML, analytics, and production-ready full-stack builds with a cloud-first mindset.',
    location_city TEXT DEFAULT 'Nagpur',
    timezone TEXT DEFAULT 'GMT+5:30',
    map_url TEXT DEFAULT 'https://www.openstreetmap.org/export/embed.html?bbox=79.0506%2C21.1200%2C79.1106%2C21.1800&layer=mapnik&marker=21.150037219633752%2C79.08060139999999',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 5. Skills Table
CREATE TABLE IF NOT EXISTS public.skills (
    id TEXT PRIMARY KEY,
    label TEXT NOT NULL,
    value INT NOT NULL DEFAULT 50,
    color TEXT NOT NULL DEFAULT 'cyan',
    deleted BOOLEAN NOT NULL DEFAULT false,
    order_index INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 6. Education Table
CREATE TABLE IF NOT EXISTS public.education (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    place TEXT NOT NULL,
    status TEXT DEFAULT '',
    deleted BOOLEAN NOT NULL DEFAULT false,
    order_index INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 7. Certifications Table
CREATE TABLE IF NOT EXISTS public.certifications (
    id TEXT PRIMARY KEY,
    label TEXT NOT NULL,
    deleted BOOLEAN NOT NULL DEFAULT false,
    order_index INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 8. Projects Table
CREATE TABLE IF NOT EXISTS public.projects (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    tags TEXT[] DEFAULT ARRAY[]::TEXT[],
    accent TEXT DEFAULT 'cyan',
    icon_key TEXT DEFAULT 'file-text',
    link TEXT DEFAULT '',
    image TEXT DEFAULT '',
    deleted BOOLEAN NOT NULL DEFAULT false,
    order_index INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 9. Contact Section Table
CREATE TABLE IF NOT EXISTS public.contact_section (
    id INT PRIMARY KEY DEFAULT 1,
    eyebrow TEXT DEFAULT 'Let’s talk',
    title TEXT DEFAULT 'Get In Touch',
    subtitle TEXT DEFAULT 'Have a project in mind or looking for a collaborator? Send a message and I’ll reply soon.',
    emailjs_service_id TEXT DEFAULT 'service_tbdm0d2',
    emailjs_template_id TEXT DEFAULT 'template_pch5iiw',
    emailjs_public_key TEXT DEFAULT 'CtQwEFyX5Kq-7gqmJ',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 10. Contact Links Table
CREATE TABLE IF NOT EXISTS public.contact_links (
    id TEXT PRIMARY KEY,
    icon_key TEXT NOT NULL DEFAULT 'mail',
    title TEXT NOT NULL,
    text TEXT NOT NULL,
    href TEXT NOT NULL,
    deleted BOOLEAN NOT NULL DEFAULT false,
    order_index INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 11. Footer Section Table
CREATE TABLE IF NOT EXISTS public.footer_section (
    id INT PRIMARY KEY DEFAULT 1,
    brand TEXT DEFAULT 'JARVIS',
    name TEXT DEFAULT 'Ameya Ramteke',
    tagline TEXT DEFAULT 'AI · Data · Web',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 12. Footer Quick Links Table
CREATE TABLE IF NOT EXISTS public.footer_quick_links (
    id TEXT PRIMARY KEY,
    label TEXT NOT NULL,
    href TEXT NOT NULL,
    deleted BOOLEAN NOT NULL DEFAULT false,
    order_index INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 13. Footer Social Links Table
CREATE TABLE IF NOT EXISTS public.footer_social_links (
    id TEXT PRIMARY KEY,
    icon_key TEXT NOT NULL DEFAULT 'github',
    label TEXT NOT NULL,
    href TEXT NOT NULL,
    deleted BOOLEAN NOT NULL DEFAULT false,
    order_index INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Public visitors have read-only access (SELECT).
-- Authenticated admins have full read/write access (INSERT, UPDATE, DELETE).
-- ==============================================================================

DO $$
DECLARE
    tbl text;
    tables text[] := ARRAY[
        'site_settings',
        'hero_section',
        'hero_stats',
        'about_section',
        'skills',
        'education',
        'certifications',
        'projects',
        'contact_section',
        'contact_links',
        'footer_section',
        'footer_quick_links',
        'footer_social_links'
    ];
BEGIN
    FOREACH tbl IN ARRAY tables LOOP
        EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);

        -- Public Read Policy
        EXECUTE format('DROP POLICY IF EXISTS "Public read access" ON public.%I;', tbl);
        EXECUTE format('CREATE POLICY "Public read access" ON public.%I FOR SELECT USING (true);', tbl);

        -- Authenticated Admin Full Access Policy
        EXECUTE format('DROP POLICY IF EXISTS "Authenticated admin full access" ON public.%I;', tbl);
        EXECUTE format('CREATE POLICY "Authenticated admin full access" ON public.%I FOR ALL TO authenticated USING (true) WITH CHECK (true);', tbl);
    END LOOP;
END $$;
