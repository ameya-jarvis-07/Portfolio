# Dynamic 3D Portfolio & Full-Stack Next.js CMS

A premium developer portfolio featuring a dynamic 3D background, smooth scroll transitions, and a built-in content management system (CMS) dashboard. Built natively using Next.js App Router and local file-based storage.

---

## 🚀 Technology Stack

- **Framework**: Next.js 14+ (App Router)
- **Styling**: Vanilla CSS with HSL-based dynamic light/dark mode styling
- **3D Graphics**: Three.js integrated via React Three Fiber (`@react-three/fiber` & `@react-three/drei`)
- **Animations**: GSAP + ScrollTrigger
- **Database**: Supabase (PostgreSQL with 13 relational tables & Row Level Security) with local JSON fallback under `data/`
- **Auth**: Supabase Auth with HMAC session bridge

---

## 📂 Architecture & Routing

- `/` (Root): Public-facing portfolio page serving server-rendered portfolio content.
- `/hellothere`: Secure admin login gateway (Supabase Auth / Email + Password).
- `/welcometocms`: Protected admin console dashboard to manage portfolio data, soft-delete items, and manage the recycle bin.
- `/api/portfolio`: Database read (GET) and write (POST) API endpoints with automatic Supabase sync & local fallback.
- `/api/auth`: Authentication state, session bridge, and secure cookie management.

---

## 🛠️ Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Supabase (Optional but Recommended)
See the complete guide in [**`SUPABASE_SETUP_AND_MIGRATION.md`**](file:///d:/Codes/Portfolio/SUPABASE_SETUP_AND_MIGRATION.md) for full setup instructions:
1. Run [`supabase/schema.sql`](file:///d:/Codes/Portfolio/supabase/schema.sql) in your Supabase SQL Editor.
2. Add your keys to `.env.local` (see [`.env.example`](file:///d:/Codes/Portfolio/.env.example)).
3. Seed data: `node scripts/seed-supabase.mjs`.

### 3. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### 4. Build for Production
```bash
npm run build
npm run start
```

---

## 💾 Storage Engine & Resilience

- **Primary**: Supabase PostgreSQL database across 13 dedicated tables.
- **Fallback**: Local JSON storage at `data/portfolioContent.json` (active if Supabase is offline or unconfigured).