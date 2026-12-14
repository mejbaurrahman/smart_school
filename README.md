# স্মার্ট স্কুল (Smart School)

School website and management system for classes 1–10, built from the Smart School design canvas.

## Stack

- Next.js (App Router) + React + TypeScript
- Tailwind CSS v4; design tokens (colors, fonts) live in `src/app/globals.css`
- Fonts: Anek Bangla (headings) and Hind Siliguri (body) via `next/font`

## Run

```bash
npm install
cp .env.example .env          # then fill in SUPERADMIN_EMAIL / SUPERADMIN_PASSWORD
npm run db:migrate            # create the tables
npm run db:seed               # first super admin + a demo school
npm run dev
```

Sign in at `/login`. Without `DATABASE_URL` the app uses an embedded Postgres in `.data/pglite`, which suits one
development server only; set `DATABASE_URL` to a real Postgres server for production.

## Many schools, one installation

- Every school is a row in `schools`; all school data (students, fees, notices, …) carries `school_id`.
- Which school a request belongs to: the school's custom `domain`, else `<slug>.ROOT_DOMAIN`, else `DEFAULT_SCHOOL`,
  else the first active school (`src/lib/tenant.ts`).
- Name, contact details, EIIN, logo and brand colour come from the school row, so each school's website looks like its own.
- Roles: `super_admin` (all schools), `school_admin` and `staff` (`/admin`), `teacher` (`/teacher`), `guardian` (`/app`).
  School users can only sign in on their own school's site and only ever see their own school's data.

## Super admin (`/super`)

- Create schools together with their first admin, switch a school off, and open any school's website or admin
  panel in preview.
- **Raw data editor** (`/super/data`): browse, search, add, edit and delete rows in every table, filtered by school.
  Forms are built from the schema, so new tables and columns appear automatically once added to `TABLES` in
  `src/lib/super/tables.ts`. Passwords can be reset but never shown.
- Every change made there is written to `audit_log`.

## Database

- Schema: `src/db/schema.ts` (Drizzle ORM). After changing it run `npm run db:generate`, then `npm run db:migrate`.
- `npm run db:studio` opens Drizzle Studio for low-level inspection.

## Structure

- `src/app/` — website routes: `/` (home), `/admission`, `/committee`, `/fee`, `/complaint`
- `src/app/admin/` — management system: dashboard, students (+ profile), attendance, exams, fees, admit cards,
  class routine, notices & SMS, library, ID cards, complaints. Shared shell in `admin/layout.tsx`
- `src/app/app/` — parent app (phone layout): home, result, fee, attendance, bus tracking, AI study helper, admit card
- `src/app/teacher/` — teacher app (phone layout): home, roll call, marks entry, homework, own attendance
- `src/app/kiosk/` — gate fingerprint device screen (1024×600), with a demo button that simulates scans
- `src/components/ui/` — shared primitives: `Button`, `Card`, `Field`, `Chip`, `Icon`, `UploadBox`, `PictureSlot`, `SuccessState`
- `src/components/site/` — website chrome: `SiteHeader`, `SiteFooter`, `PageHero`, `Container`, `Logo`
- `src/components/admin/` — admin sidebar (`nav.ts`), admin primitives (`ui.tsx`: Panel, StatCard, Table, Badge, …),
  sample data (`sample-data.ts`) and per-screen sections
- `src/components/mobile/Shell.tsx` — phone-app shell shared by the parent and teacher apps:
  `PhoneFrame`, `ScreenTitle`, `TopBar`, `BottomBar`, `TabBar`, `MCard`, `MiniStat`
- `src/components/complaint/rules.ts` — who may see which complaint; used by both the public form and the admin inbox
- `src/components/<page>/` — page-specific interactive sections
- `src/app/super/` — super admin panel; `src/app/login/` — sign-in for every role
- `src/db/` — schema and connection; `drizzle/` — migrations; `scripts/` — migrate and seed
- `src/lib/` — `tenant.ts` (current school), `auth/` (passwords, sessions, role checks), `data/` (queries used by
  pages), `actions/` (server actions), `super/` (raw data editor), `site.ts` (nav), `bn.ts` (Bangla digits, Taka), `cn.ts`

Values in `[square brackets]` are seed placeholders; edit them per school in the super admin panel.

What reads from the database so far: school details and colour on every screen, homepage notices, the
managing committee, the admin student list and student profiles, and logins for every portal. The other admin
screens, the parent and teacher apps and the kiosk still show sample data (marked নমুনা ডেটা) and are being
connected screen by screen; their data can already be entered through the raw data editor.
Not built yet: messaging, and the admin teachers & staff, transport and settings sections (greyed out).
