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
// Use service role key if available for administrative seeding, else fall back to anon key
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('\x1b[31m[ERROR]\x1b[0m Supabase URL and Key must be defined in your environment or .env.local file.');
  console.log('Required keys:');
  console.log('  - NEXT_PUBLIC_SUPABASE_URL');
  console.log('  - SUPABASE_SERVICE_ROLE_KEY (recommended for seeding) OR NEXT_PUBLIC_SUPABASE_ANON_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function runSeed() {
  const contentPath = path.join(rootDir, 'data', 'portfolioContent.json');
  if (!fs.existsSync(contentPath)) {
    console.error(`\x1b[31m[ERROR]\x1b[0m Could not find portfolioContent.json at ${contentPath}`);
    process.exit(1);
  }

  console.log('\x1b[34m[INFO]\x1b[0m Reading local portfolio content from data/portfolioContent.json...');
  const raw = fs.readFileSync(contentPath, 'utf-8');
  const content = JSON.parse(raw);

  console.log('\x1b[34m[INFO]\x1b[0m Connecting to Supabase project at', supabaseUrl);
  const now = new Date().toISOString();

  try {
    // 1. Site Settings
    console.log('  -> Seeding site_settings...');
    const { error: siteErr } = await supabase.from('site_settings').upsert({
      id: 1,
      brand: content.site.brand,
      owner_name: content.site.ownerName,
      role: content.site.role,
      updated_at: now,
    });
    if (siteErr) throw siteErr;

    // 2. Hero Section
    console.log('  -> Seeding hero_section & hero_stats...');
    const { error: heroErr } = await supabase.from('hero_section').upsert({
      id: 1,
      eyebrow: content.hero.eyebrow,
      name: content.hero.name,
      title: content.hero.title,
      subtitle: content.hero.subtitle,
      image: content.hero.image,
      resume_url: content.hero.resumeUrl,
      primary_button_label: content.hero.buttons?.primaryLabel,
      secondary_button_label: content.hero.buttons?.secondaryLabel,
      highlights: content.hero.highlights || [],
      updated_at: now,
    });
    if (heroErr) throw heroErr;

    if (Array.isArray(content.hero.stats)) {
      const statsRows = content.hero.stats.map((s, idx) => ({
        id: s.id || `stat-${idx}`,
        value: s.value,
        label: s.label,
        order_index: idx,
        updated_at: now,
      }));
      const { error: statsErr } = await supabase.from('hero_stats').upsert(statsRows);
      if (statsErr) throw statsErr;
    }

    // 3. About Section
    console.log('  -> Seeding about_section, skills, education & certifications...');
    const { error: aboutErr } = await supabase.from('about_section').upsert({
      id: 1,
      profile_name: content.about.profileName,
      profile_title: content.about.profileTitle,
      bio: content.about.bio,
      location: content.about.location,
      availability: content.about.availability,
      technical_focus: content.about.technicalFocus,
      location_city: content.about.locationCity,
      timezone: content.about.timezone,
      map_url: content.about.mapUrl,
      updated_at: now,
    });
    if (aboutErr) throw aboutErr;

    if (Array.isArray(content.about.skillBars)) {
      const skillRows = content.about.skillBars.map((s, idx) => ({
        id: s.id || `skill-${idx}`,
        label: s.label,
        value: s.value,
        color: s.color,
        deleted: Boolean(s.deleted),
        order_index: idx,
        updated_at: now,
      }));
      const { error: skillErr } = await supabase.from('skills').upsert(skillRows);
      if (skillErr) throw skillErr;
    }

    if (Array.isArray(content.about.education)) {
      const eduRows = content.about.education.map((e, idx) => ({
        id: e.id || `edu-${idx}`,
        title: e.title,
        place: e.place,
        status: e.status || '',
        deleted: Boolean(e.deleted),
        order_index: idx,
        updated_at: now,
      }));
      const { error: eduErr } = await supabase.from('education').upsert(eduRows);
      if (eduErr) throw eduErr;
    }

    if (Array.isArray(content.about.certifications)) {
      const certRows = content.about.certifications.map((c, idx) => ({
        id: c.id || `cert-${idx}`,
        label: c.label,
        deleted: Boolean(c.deleted),
        order_index: idx,
        updated_at: now,
      }));
      const { error: certErr } = await supabase.from('certifications').upsert(certRows);
      if (certErr) throw certErr;
    }

    // 4. Projects
    console.log('  -> Seeding projects...');
    if (Array.isArray(content.projects)) {
      const projRows = content.projects.map((p, idx) => ({
        id: p.id || `project-${idx}`,
        title: p.title,
        description: p.description || '',
        tags: p.tags || [],
        accent: p.accent || 'cyan',
        icon_key: p.iconKey || 'file-text',
        link: p.link || '',
        image: p.image || '',
        deleted: Boolean(p.deleted),
        order_index: idx,
        updated_at: now,
      }));
      const { error: projErr } = await supabase.from('projects').upsert(projRows);
      if (projErr) throw projErr;
    }

    // 5. Contact Section
    console.log('  -> Seeding contact_section & contact_links...');
    const { error: contactErr } = await supabase.from('contact_section').upsert({
      id: 1,
      eyebrow: content.contact.eyebrow,
      title: content.contact.title,
      subtitle: content.contact.subtitle,
      emailjs_service_id: content.contact.emailjs?.serviceId,
      emailjs_template_id: content.contact.emailjs?.templateId,
      emailjs_public_key: content.contact.emailjs?.publicKey,
      updated_at: now,
    });
    if (contactErr) throw contactErr;

    if (Array.isArray(content.contact.links)) {
      const linkRows = content.contact.links.map((l, idx) => ({
        id: l.id || `contact-${idx}`,
        icon_key: l.iconKey || 'mail',
        title: l.title,
        text: l.text,
        href: l.href,
        deleted: Boolean(l.deleted),
        order_index: idx,
        updated_at: now,
      }));
      const { error: linkErr } = await supabase.from('contact_links').upsert(linkRows);
      if (linkErr) throw linkErr;
    }

    // 6. Footer Section
    console.log('  -> Seeding footer_section, quick_links & social_links...');
    const { error: footerErr } = await supabase.from('footer_section').upsert({
      id: 1,
      brand: content.footer.brand,
      name: content.footer.name,
      tagline: content.footer.tagline,
      updated_at: now,
    });
    if (footerErr) throw footerErr;

    if (Array.isArray(content.footer.quickLinks)) {
      const qRows = content.footer.quickLinks.map((q, idx) => ({
        id: q.id || `footer-quick-${idx}`,
        label: q.label,
        href: q.href,
        deleted: Boolean(q.deleted),
        order_index: idx,
        updated_at: now,
      }));
      const { error: qErr } = await supabase.from('footer_quick_links').upsert(qRows);
      if (qErr) throw qErr;
    }

    if (Array.isArray(content.footer.socialLinks)) {
      const sRows = content.footer.socialLinks.map((s, idx) => ({
        id: s.id || `footer-social-${idx}`,
        icon_key: s.iconKey || 'github',
        label: s.label,
        href: s.href,
        deleted: Boolean(s.deleted),
        order_index: idx,
        updated_at: now,
      }));
      const { error: sErr } = await supabase.from('footer_social_links').upsert(sRows);
      if (sErr) throw sErr;
    }

    console.log('\n\x1b[32m[SUCCESS]\x1b[0m All 13 tables seeded successfully in Supabase!');
  } catch (error) {
    console.error('\n\x1b[31m[FAILED]\x1b[0m Failed seeding Supabase tables:', error.message);
    process.exit(1);
  }
}

runSeed();
