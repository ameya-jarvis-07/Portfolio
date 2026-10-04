# Supabase Setup & Migration Guide

This guide walks you through migrating the portfolio database from static JSON / local files to **Supabase** with **13 granular relational tables**, **Row Level Security (RLS)**, **Supabase Auth**, and an automated data seeder.

---

## 🏗️ Architecture Overview

The system uses a relational PostgreSQL database on Supabase with 13 tables:

```
├── Global & Section Tables
│   ├── site_settings          # Brand name, owner name, roles
│   ├── hero_section           # Headline, title, subtitle, buttons, highlights
│   ├── about_section          # Bio, location, availability, map URL
│   ├── contact_section        # Contact headings, EmailJS keys
│   └── footer_section         # Footer brand, name, tagline
│
└── Relational Collection Tables
    ├── hero_stats             # Stats metrics with order_index
    ├── skills                 # Skill bars, proficiency %, color, deleted flag
    ├── education              # Education records, status, deleted flag
    ├── certifications         # Certifications list, deleted flag
    ├── projects               # Projects, tags, Lucide icon keys, links, deleted flag
    ├── contact_links          # Social & contact links, phone, email, map pin
    ├── footer_quick_links     # Quick navigation anchor links
    └── footer_social_links    # Social media profile links
```

### Security & Access Control (RLS)
- **Public Read (`SELECT`)**: Anyone can read portfolio content (used by visitors on `/`).
- **Admin Write (`INSERT`, `UPDATE`, `DELETE`)**: Only authenticated administrators logged into Supabase Auth can modify records.
- **Offline Fallback**: If Supabase credentials are missing or the service is temporarily unreachable, the application automatically falls back to [`data/portfolioContent.json`](file:///d:/Codes/Portfolio/data/portfolioContent.json).

---

## 📋 Step-by-Step Setup Guide

### Step 1: Create a Supabase Project
1. Log in to [Supabase](https://supabase.com).
2. Click **New project**.
3. Choose an organization, enter a project name (e.g. `portfolio-db`), set a database password, and choose a region close to your target audience.
4. Wait 1–2 minutes for the database to provision.

---

### Step 2: Apply the SQL Schema (13 Tables + Storage Bucket)
1. In your Supabase project dashboard, navigate to the **SQL Editor** from the left navigation menu.
2. Click **New query**.
3. Copy and run [`supabase/schema.sql`](file:///d:/Codes/Portfolio/supabase/schema.sql) to create the 13 relational tables and RLS policies.
4. Copy and run [`supabase/storage.sql`](file:///d:/Codes/Portfolio/supabase/storage.sql) to create the `portfolio-assets` public bucket and upload policies.

---

### Step 3: Create an Admin User in Supabase Auth
1. Go to **Authentication** -> **Users** in the Supabase dashboard.
2. Click **Add User** -> **Create User**.
3. Enter your admin **Email** and a secure **Password**.
4. Set **Auto Confirm User?** to **ON** (checked) so you can log in immediately without email confirmation.
5. Click **Create User**.

---

### Step 4: Configure Environment Variables
In your local project root (`d:/Codes/Portfolio`), create or edit `.env.local` (or `.env`):

```env
# 1. Supabase Project URL (Dashboard -> Project Settings -> API)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co

# 2. Supabase Anon Public Key (Dashboard -> Project Settings -> API)
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...

# 3. Supabase Service Role Secret Key (Needed for running the seed and asset migration scripts)
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...
```

---

### Step 5: Seed Content & Migrate Assets
Run the two automated scripts:

1. **Seed 13 Database Tables**:
   ```bash
   node scripts/seed-supabase.mjs
   ```
2. **Migrate Photos, Resume & Assets to Supabase Storage**:
   ```bash
   node scripts/migrate-assets-to-supabase.mjs
   ```
   *This automatically uploads your `Resume.pdf`, `image.webp`, `header.png`, and `image.png` to the Supabase CDN and updates all database records with their public CDN URLs.*

---

### Step 6: Start Development & Explore the Redesigned CMS
Run the Next.js dev server:
```bash
npm run dev
```

1. **Visit Public Site**: Open `http://localhost:3000/`. Confirm that hero photo, resume download, about, projects, skills, and contact render directly from Supabase CDN and database tables.
2. **Access Redesigned CMS**: Go to `http://localhost:3000/hellothere`.
3. **Log In**: Enter your Supabase admin email and password.
4. **Features in the Redesigned CMS (`/welcometocms`)**:
   - 📊 **Overview**: System connectivity status, live metric counters, JSON export/import.
   - ⚡ **Hero**: Copy editor, feature highlight manager, stat counters, and **drag-and-drop Supabase file uploaders** for Profile Photo & Resume PDF.
   - 👤 **About & Skills**: Biography editor, skill proficiency sliders (0–100%) with color themes, education history, and certification badges.
   - 💼 **Projects**: Project cards, mockup image uploader, interactive tag manager (type & Enter/comma), Lucide icon picker, and accent color swatches.
   - ✉️ **Contact**: EmailJS credentials manager and direct contact/social cards.
   - ⚓ **Footer**: Brand tagline, navigation anchors, and social links.
   - 🖼️ **Media Library**: Real-time explorer of all files in your `portfolio-assets` bucket with one-click URL copy and delete.
   - 🗑️ **Trash Bin**: Centralized recovery bin for soft-deleted projects, skills, and links with 1-click **Restore** or **Permanent Delete**.
   - 💻 / 📱 **Device Switcher**: Test your site in Desktop (100%), Tablet (768px), and Phone (384px) preview viewports side-by-side with zero-latency synchronization.


---

## 🛠️ Maintenance & Useful Commands

| Task | Command |
| :--- | :--- |
| **Run Dev Server** | `npm run dev` |
| **Production Build** | `npm run build` |
| **Re-seed Supabase** | `node scripts/seed-supabase.mjs` |
| **Reset Schema in Supabase** | Re-run [`supabase/schema.sql`](file:///d:/Codes/Portfolio/supabase/schema.sql) in SQL Editor |

---

## ❓ Troubleshooting

### 1. `Failed to load from Supabase, attempting fallback`
- Verify that `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local` have no trailing spaces or quotes.
- Restart your Next.js server (`npm run dev`) after modifying `.env.local`.

### 2. `Invalid Supabase login credentials` at `/hellothere`
- Ensure the user was created in **Supabase Dashboard -> Authentication -> Users**.
- Ensure the user's email was confirmed (or created with "Auto Confirm User" enabled).

### 3. Changes don't persist on "Save Changes"
- Check that Row Level Security (RLS) is enabled on all tables and that the policy `Authenticated admin full access` exists for `TO authenticated`.
- Ensure your session has not expired; if in doubt, log out at `/welcometocms` and log back in at `/hellothere`.
