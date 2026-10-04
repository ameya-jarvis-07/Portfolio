import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// Helper to parse .env.local or .env
function loadEnv() {
  const envFiles = ['.env.local', '.env'];
  for (const file of envFiles) {
    const fullPath = path.join(rootDir, file);
    if (fs.existsSync(fullPath)) {
      const content = fs.readFileSync(fullPath, 'utf-8');
      content.split('\n').forEach((line) => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#')) {
          const [key, ...rest] = trimmed.split('=');
          const val = rest.join('=').trim().replace(/^["']|["']$/g, '');
          if (key && !process.env[key.trim()]) {
            process.env[key.trim()] = val;
          }
        }
      });
    }
  }
}

loadEnv();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('\x1b[31m[ERROR]\x1b[0m Supabase URL and Key must be defined in your environment or .env.local file.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const MIME_MAP = {
  '.pdf': 'application/pdf',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

async function ensureBucket(bucketName) {
  const { data: buckets, error: listError } = await supabase.storage.listBuckets();
  if (listError) {
    console.warn('\x1b[33m[WARN]\x1b[0m Could not list buckets (may require service role key):', listError.message);
    return;
  }

  const exists = (buckets || []).some((b) => b.name === bucketName);
  if (!exists) {
    console.log(`\x1b[34m[INFO]\x1b[0m Creating public storage bucket: ${bucketName}...`);
    const { error: createError } = await supabase.storage.createBucket(bucketName, {
      public: true,
      fileSizeLimit: 52428800, // 50MB
    });
    if (createError) {
      console.warn(`\x1b[33m[WARN]\x1b[0m Could not auto-create bucket: ${createError.message}. Make sure to run supabase/storage.sql.`);
    } else {
      console.log(`\x1b[32m[SUCCESS]\x1b[0m Bucket '${bucketName}' created.`);
    }
  }
}

async function uploadFile(bucketName, localFilePath, targetPath) {
  const buffer = fs.readFileSync(localFilePath);
  const ext = path.extname(localFilePath).toLowerCase();
  const contentType = MIME_MAP[ext] || 'application/octet-stream';

  const { error } = await supabase.storage
    .from(bucketName)
    .upload(targetPath, buffer, {
      contentType,
      upsert: true,
      cacheControl: '3600',
    });

  if (error) {
    throw new Error(`Failed uploading ${targetPath}: ${error.message}`);
  }

  const { data } = supabase.storage
    .from(bucketName)
    .getPublicUrl(targetPath);

  return data.publicUrl;
}

async function runAssetMigration() {
  const BUCKET = 'portfolio-assets';
  const assetsDir = path.join(rootDir, 'public', 'Assets');

  if (!fs.existsSync(assetsDir)) {
    console.error(`\x1b[31m[ERROR]\x1b[0m Assets directory not found at: ${assetsDir}`);
    process.exit(1);
  }

  console.log(`\x1b[34m[INFO]\x1b[0m Starting asset migration to Supabase Storage bucket '${BUCKET}'...`);
  await ensureBucket(BUCKET);

  const files = fs.readdirSync(assetsDir);
  const uploadedUrls = {};

  for (const filename of files) {
    const fullPath = path.join(assetsDir, filename);
    const stat = fs.statSync(fullPath);
    if (stat.isFile()) {
      console.log(`  -> Uploading ${filename} (${(stat.size / 1024).toFixed(1)} KB)...`);
      try {
        const publicUrl = await uploadFile(BUCKET, fullPath, filename);
        uploadedUrls[filename] = publicUrl;
        console.log(`     ✓ Public URL: ${publicUrl}`);
      } catch (err) {
        console.error(`     ✗ Error: ${err.message}`);
      }
    }
  }

  console.log('\n\x1b[34m[INFO]\x1b[0m Updating database tables with new Supabase CDN asset URLs...');
  const heroImageUrl = uploadedUrls['image.webp'] || uploadedUrls['image.png'];
  const resumeUrl = uploadedUrls['Resume.pdf'];

  if (heroImageUrl || resumeUrl) {
    const updates = {};
    if (heroImageUrl) updates.image = heroImageUrl;
    if (resumeUrl) updates.resume_url = resumeUrl;
    updates.updated_at = new Date().toISOString();

    const { error: heroErr } = await supabase
      .from('hero_section')
      .update(updates)
      .eq('id', 1);

    if (heroErr) {
      console.warn('  ✗ Failed to update hero_section:', heroErr.message);
    } else {
      console.log('  ✓ hero_section updated with Supabase Storage URLs.');
    }
  }

  if (resumeUrl) {
    const { error: linkErr } = await supabase
      .from('footer_quick_links')
      .update({ href: resumeUrl, updated_at: new Date().toISOString() })
      .eq('id', 'footer-resume');

    if (linkErr) {
      console.warn('  ✗ Failed to update footer-resume link:', linkErr.message);
    } else {
      console.log('  ✓ footer_quick_links updated with Supabase Storage Resume URL.');
    }
  }

  // Also update local cache in data/portfolioContent.json
  const contentFile = path.join(rootDir, 'data', 'portfolioContent.json');
  if (fs.existsSync(contentFile)) {
    try {
      const content = JSON.parse(fs.readFileSync(contentFile, 'utf-8'));
      if (heroImageUrl && content.hero) content.hero.image = heroImageUrl;
      if (resumeUrl && content.hero) content.hero.resumeUrl = resumeUrl;
      if (resumeUrl && content.footer?.quickLinks) {
        const rLink = content.footer.quickLinks.find((l) => l.id === 'footer-resume');
        if (rLink) rLink.href = resumeUrl;
      }
      fs.writeFileSync(contentFile, JSON.stringify(content, null, 2), 'utf-8');
      console.log('  ✓ data/portfolioContent.json local cache updated.');
    } catch (e) {
      console.warn('  ✗ Could not update local JSON file:', e.message);
    }
  }

  console.log('\n\x1b[32m[SUCCESS]\x1b[0m All assets migrated and database links updated!');
}

runAssetMigration();
