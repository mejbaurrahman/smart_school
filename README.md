# স্মার্ট স্কুল (Smart School)

School website and management system for classes 1–10, built from the Smart School design canvas.

## Stack

- Next.js (App Router) + React + TypeScript
- Tailwind CSS v4; design tokens (colors, fonts) live in `src/app/globals.css`
- Fonts: Anek Bangla (headings) and Hind Siliguri (body) via `next/font`

## One installation per school

Each school gets its own copy of this app: its own domain, its own database and its own `.env`. Nothing about a
school is in the code: its name, contact details, colour, website text and all records live in that
installation's database, and the super admin manages them from `/super`.

## Set up a new school

```bash
npm install
cp .env.example .env          # DATABASE_URL, SUPERADMIN_EMAIL, SUPERADMIN_PASSWORD, SCHOOL_NAME
npm run db:migrate            # create the tables
npm run db:seed               # super admin + school profile
npm run build && npm start
```

Then sign in at `/login` as the super admin, fill in the school profile and website text, and create the
school's admin, teacher and guardian accounts. To try the app with sample students, notices and demo logins,
run `npm run db:seed -- --demo` instead.

`db:migrate` and `db:seed` read `.env` and print which database they are writing to. Check it shows your
database host, not "built-in database"; otherwise `DATABASE_URL` is missing from `.env`.

Without `DATABASE_URL` the app uses an embedded Postgres in `.data/pglite`, which suits one development server
only; production needs a Postgres server.

## Roles

- `super_admin`: the person who installs and runs the system; full control of all data in `/super`, and can also
  open every portal.
- `school_admin`, `staff`: the school's management system (`/admin`) and the gate kiosk (`/kiosk`). They cannot
  change the school profile or website text; only the super admin can.
- `teacher`: the teacher app (`/teacher`). `guardian`: the parent app (`/app`).

## Super admin (`/super`)

- **School profile**: name, English name, tagline, EIIN, year established, phone, email, address, logo and brand
  colour, used across the website, portals, ID cards and admit cards.
- **Website text** (`/super/content`): homepage headline and figures, president's and head teacher's messages,
  committee term, admission office hours. New editable texts are added in `src/lib/content-defaults.ts`.
- **Raw data editor** (`/super/data`): browse, search, add, edit and delete rows in every table. Forms are built
  from the schema, so new tables and columns appear once added to `TABLES` in `src/lib/super/tables.ts`.
  Passwords can be reset but never shown.
- Every change made in `/super` is written to `audit_log`.

## Database

- Schema: `src/db/schema.ts` (Drizzle ORM). After changing it run `npm run db:generate`, then `npm run db:migrate`
  on every installation.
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
- `src/lib/` — `school.ts` (school profile), `content.ts` (website text), `auth/` (passwords, sessions, role checks), `data/` (queries used by
  pages), `actions/` (server actions), `super/` (raw data editor), `site.ts` (nav), `bn.ts` (Bangla digits, Taka), `cn.ts`

Values in `[square brackets]` are seed placeholders; replace them in the super admin panel.

What reads from and saves to the database so far:

- school details and colour on every screen, website text, homepage notices, the managing committee, and logins for every portal;
- **students**: add, edit, change status; list and profiles; new students get the next `SS-YYYY-####` ID;
- **notices**: publish now or at a set time, to the website and/or the parent app, for everyone, guardians, teachers,
  students with dues or one class; pin and delete. SMS is shown but not connected;
- **fees**: create a bill for a class (or all), take payment at the counter (the oldest bill is paid first, a numbered
  receipt is printed), dues list, this month's collection and fee structure (`fee_rates`, edited in the raw data editor);
- **attendance**: class roll call for any past day, today's counts, fingerprint entries and the staff table. The gate
  fingerprint device itself still needs connecting; when it writes to the `attendance` table its entries appear here.

The dashboard, exams, routine, library, ID and admit cards, complaints inbox, the parent and teacher apps and the
kiosk still show sample data (marked নমুনা ডেটা); their data can already be entered through the raw data editor.
Not built yet: messaging, and the admin teachers & staff, transport and settings sections (greyed out).
