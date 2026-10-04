import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = () => {
  return Boolean(supabaseUrl && supabaseAnonKey);
};

export const supabase = isSupabaseConfigured()
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

/**
 * Fetch all granular tables from Supabase and construct the unified portfolio content object
 */
export async function fetchFullPortfolioFromSupabase(customClient = null) {
  const client = customClient || supabase;
  if (!client) throw new Error('Supabase client is not configured.');

  const [
    siteRes,
    heroRes,
    statsRes,
    aboutRes,
    skillsRes,
    eduRes,
    certsRes,
    projectsRes,
    contactRes,
    contactLinksRes,
    footerRes,
    quickLinksRes,
    socialLinksRes,
  ] = await Promise.all([
    client.from('site_settings').select('*').eq('id', 1).maybeSingle(),
    client.from('hero_section').select('*').eq('id', 1).maybeSingle(),
    client.from('hero_stats').select('*').order('order_index', { ascending: true }),
    client.from('about_section').select('*').eq('id', 1).maybeSingle(),
    client.from('skills').select('*').order('order_index', { ascending: true }),
    client.from('education').select('*').order('order_index', { ascending: true }),
    client.from('certifications').select('*').order('order_index', { ascending: true }),
    client.from('projects').select('*').order('order_index', { ascending: true }),
    client.from('contact_section').select('*').eq('id', 1).maybeSingle(),
    client.from('contact_links').select('*').order('order_index', { ascending: true }),
    client.from('footer_section').select('*').eq('id', 1).maybeSingle(),
    client.from('footer_quick_links').select('*').order('order_index', { ascending: true }),
    client.from('footer_social_links').select('*').order('order_index', { ascending: true }),
  ]);

  const site = siteRes.data;
  const hero = heroRes.data;
  const about = aboutRes.data;
  const contact = contactRes.data;
  const footer = footerRes.data;

  // Format arrays cleanly
  const stats = (statsRes.data || []).map((s) => ({
    id: s.id,
    value: s.value,
    label: s.label,
  }));

  const skillBars = (skillsRes.data || []).map((s) => ({
    id: s.id,
    label: s.label,
    value: s.value,
    color: s.color,
    deleted: Boolean(s.deleted),
  }));

  const education = (eduRes.data || []).map((e) => ({
    id: e.id,
    title: e.title,
    place: e.place,
    status: e.status || '',
    deleted: Boolean(e.deleted),
  }));

  const certifications = (certsRes.data || []).map((c) => ({
    id: c.id,
    label: c.label,
    deleted: Boolean(c.deleted),
  }));

  const projects = (projectsRes.data || []).map((p) => ({
    id: p.id,
    title: p.title,
    description: p.description || '',
    tags: p.tags || [],
    accent: p.accent || 'cyan',
    iconKey: p.icon_key || 'file-text',
    link: p.link || '',
    image: p.image || '',
    deleted: Boolean(p.deleted),
  }));

  const contactLinks = (contactLinksRes.data || []).map((l) => ({
    id: l.id,
    iconKey: l.icon_key || 'mail',
    title: l.title,
    text: l.text,
    href: l.href,
    deleted: Boolean(l.deleted),
  }));

  const quickLinks = (quickLinksRes.data || []).map((q) => ({
    id: q.id,
    label: q.label,
    href: q.href,
    deleted: Boolean(q.deleted),
  }));

  const socialLinks = (socialLinksRes.data || []).map((s) => ({
    id: s.id,
    iconKey: s.icon_key || 'github',
    label: s.label,
    href: s.href,
    deleted: Boolean(s.deleted),
  }));

  return {
    site: {
      brand: site?.brand || 'JARVIS',
      ownerName: site?.owner_name || 'Ameya Ramteke',
      role: site?.role || 'AI · Data · Web',
    },
    hero: {
      eyebrow: hero?.eyebrow || 'AI & Data Science',
      name: hero?.name || 'Ameya Ramteke',
      title: hero?.title || 'AI & DS Engineer',
      subtitle: hero?.subtitle || '',
      image: hero?.image || '/Assets/image.webp',
      resumeUrl: hero?.resume_url || '/Assets/Resume.pdf',
      buttons: {
        primaryLabel: hero?.primary_button_label || 'View Projects',
        secondaryLabel: hero?.secondary_button_label || 'Download Resume',
      },
      highlights: hero?.highlights || [],
      stats,
    },
    about: {
      profileName: about?.profile_name || 'Ameya Ramteke',
      profileTitle: about?.profile_title || 'AI & Data Science Engineer',
      bio: about?.bio || '',
      location: about?.location || 'Nagpur, India',
      availability: about?.availability || 'Open to work',
      technicalFocus: about?.technical_focus || '',
      locationCity: about?.location_city || 'Nagpur',
      timezone: about?.timezone || 'GMT+5:30',
      mapUrl: about?.map_url || '',
      skillBars,
      education,
      certifications,
    },
    projects,
    contact: {
      eyebrow: contact?.eyebrow || 'Let’s talk',
      title: contact?.title || 'Get In Touch',
      subtitle: contact?.subtitle || '',
      links: contactLinks,
      emailjs: {
        serviceId: contact?.emailjs_service_id || '',
        templateId: contact?.emailjs_template_id || '',
        publicKey: contact?.emailjs_public_key || '',
      },
    },
    footer: {
      brand: footer?.brand || 'JARVIS',
      name: footer?.name || 'Ameya Ramteke',
      tagline: footer?.tagline || 'AI · Data · Web',
      quickLinks,
      socialLinks,
    },
  };
}

/**
 * Save full portfolio content to granular Supabase tables
 */
export async function saveFullPortfolioToSupabase(content, customClient = null) {
  const client = customClient || supabase;
  if (!client) throw new Error('Supabase client is not configured.');

  const now = new Date().toISOString();

  // 1. Site settings
  if (content.site) {
    const { error } = await client.from('site_settings').upsert({
      id: 1,
      brand: content.site.brand,
      owner_name: content.site.ownerName,
      role: content.site.role,
      updated_at: now,
    });
    if (error) throw new Error('Failed saving site settings: ' + error.message);
  }

  // 2. Hero section
  if (content.hero) {
    const { error: heroErr } = await client.from('hero_section').upsert({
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
    if (heroErr) throw new Error('Failed saving hero section: ' + heroErr.message);

    // Hero stats
    if (Array.isArray(content.hero.stats) && content.hero.stats.length > 0) {
      const statsRows = content.hero.stats.map((s, idx) => ({
        id: s.id || `stat-${idx}`,
        value: s.value,
        label: s.label,
        order_index: idx,
        updated_at: now,
      }));
      const { error: statsErr } = await client.from('hero_stats').upsert(statsRows);
      if (statsErr) throw new Error('Failed saving hero stats: ' + statsErr.message);
    }
  }

  // 3. About section
  if (content.about) {
    const { error: aboutErr } = await client.from('about_section').upsert({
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
    if (aboutErr) throw new Error('Failed saving about section: ' + aboutErr.message);

    // Skills
    if (Array.isArray(content.about.skillBars) && content.about.skillBars.length > 0) {
      const skillRows = content.about.skillBars.map((s, idx) => ({
        id: s.id || `skill-${idx}`,
        label: s.label,
        value: s.value,
        color: s.color,
        deleted: Boolean(s.deleted),
        order_index: idx,
        updated_at: now,
      }));
      const { error: skillErr } = await client.from('skills').upsert(skillRows);
      if (skillErr) throw new Error('Failed saving skills: ' + skillErr.message);
    }

    // Education
    if (Array.isArray(content.about.education) && content.about.education.length > 0) {
      const eduRows = content.about.education.map((e, idx) => ({
        id: e.id || `edu-${idx}`,
        title: e.title,
        place: e.place,
        status: e.status || '',
        deleted: Boolean(e.deleted),
        order_index: idx,
        updated_at: now,
      }));
      const { error: eduErr } = await client.from('education').upsert(eduRows);
      if (eduErr) throw new Error('Failed saving education: ' + eduErr.message);
    }

    // Certifications
    if (Array.isArray(content.about.certifications) && content.about.certifications.length > 0) {
      const certRows = content.about.certifications.map((c, idx) => ({
        id: c.id || `cert-${idx}`,
        label: c.label,
        deleted: Boolean(c.deleted),
        order_index: idx,
        updated_at: now,
      }));
      const { error: certErr } = await client.from('certifications').upsert(certRows);
      if (certErr) throw new Error('Failed saving certifications: ' + certErr.message);
    }
  }

  // 4. Projects
  if (Array.isArray(content.projects) && content.projects.length > 0) {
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
    const { error: projErr } = await client.from('projects').upsert(projRows);
    if (projErr) throw new Error('Failed saving projects: ' + projErr.message);
  }

  // 5. Contact section
  if (content.contact) {
    const { error: contactErr } = await client.from('contact_section').upsert({
      id: 1,
      eyebrow: content.contact.eyebrow,
      title: content.contact.title,
      subtitle: content.contact.subtitle,
      emailjs_service_id: content.contact.emailjs?.serviceId,
      emailjs_template_id: content.contact.emailjs?.templateId,
      emailjs_public_key: content.contact.emailjs?.publicKey,
      updated_at: now,
    });
    if (contactErr) throw new Error('Failed saving contact section: ' + contactErr.message);

    // Contact links
    if (Array.isArray(content.contact.links) && content.contact.links.length > 0) {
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
      const { error: linkErr } = await client.from('contact_links').upsert(linkRows);
      if (linkErr) throw new Error('Failed saving contact links: ' + linkErr.message);
    }
  }

  // 6. Footer section
  if (content.footer) {
    const { error: footerErr } = await client.from('footer_section').upsert({
      id: 1,
      brand: content.footer.brand,
      name: content.footer.name,
      tagline: content.footer.tagline,
      updated_at: now,
    });
    if (footerErr) throw new Error('Failed saving footer section: ' + footerErr.message);

    // Quick links
    if (Array.isArray(content.footer.quickLinks) && content.footer.quickLinks.length > 0) {
      const qRows = content.footer.quickLinks.map((q, idx) => ({
        id: q.id || `footer-quick-${idx}`,
        label: q.label,
        href: q.href,
        deleted: Boolean(q.deleted),
        order_index: idx,
        updated_at: now,
      }));
      const { error: qErr } = await client.from('footer_quick_links').upsert(qRows);
      if (qErr) throw new Error('Failed saving footer quick links: ' + qErr.message);
    }

    // Social links
    if (Array.isArray(content.footer.socialLinks) && content.footer.socialLinks.length > 0) {
      const sRows = content.footer.socialLinks.map((s, idx) => ({
        id: s.id || `footer-social-${idx}`,
        icon_key: s.iconKey || 'github',
        label: s.label,
        href: s.href,
        deleted: Boolean(s.deleted),
        order_index: idx,
        updated_at: now,
      }));
      const { error: sErr } = await client.from('footer_social_links').upsert(sRows);
      if (sErr) throw new Error('Failed saving footer social links: ' + sErr.message);
    }
  }

  return true;
}

/**
 * Upload a file/Blob to the public 'portfolio-assets' Supabase Storage bucket
 * @param {File|Blob|Buffer} file - The file to upload
 * @param {string} filePath - Target path in the bucket (e.g. 'hero/profile.webp' or 'resume.pdf')
 * @param {object} [customClient] - Optional Supabase client instance
 * @returns {Promise<{publicUrl: string, error: Error|null}>}
 */
export async function uploadAssetToSupabase(file, filePath, customClient = null) {
  const client = customClient || supabase;
  if (!client) throw new Error('Supabase client is not configured.');

  // Clean filename/path
  const cleanPath = filePath.replace(/^[/\\]+/, '');

  const { data, error } = await client.storage
    .from('portfolio-assets')
    .upload(cleanPath, file, {
      upsert: true,
      cacheControl: '3600',
    });

  if (error) {
    return { publicUrl: null, error };
  }

  const { data: urlData } = client.storage
    .from('portfolio-assets')
    .getPublicUrl(cleanPath);

  return { publicUrl: urlData.publicUrl, error: null };
}

/**
 * List assets in the 'portfolio-assets' bucket
 */
export async function listSupabaseAssets(folder = '', customClient = null) {
  const client = customClient || supabase;
  if (!client) throw new Error('Supabase client is not configured.');

  const { data, error } = await client.storage
    .from('portfolio-assets')
    .list(folder, {
      limit: 100,
      sortBy: { column: 'name', order: 'asc' },
    });

  if (error) throw error;

  return (data || []).map((item) => {
    const fullPath = folder ? `${folder}/${item.name}` : item.name;
    const { data: urlData } = client.storage
      .from('portfolio-assets')
      .getPublicUrl(fullPath);

    return {
      ...item,
      path: fullPath,
      publicUrl: urlData.publicUrl,
    };
  });
}

/**
 * Delete an asset from 'portfolio-assets'
 */
export async function deleteSupabaseAsset(filePath, customClient = null) {
  const client = customClient || supabase;
  if (!client) throw new Error('Supabase client is not configured.');

  const cleanPath = filePath.replace(/^[/\\]+/, '');
  const { error } = await client.storage
    .from('portfolio-assets')
    .remove([cleanPath]);

  if (error) throw error;
  return true;
}

