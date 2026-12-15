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
cp .env.example .env          # DATABASE_URL, SUPERADMIN_PHONE, SUPERADMIN_PASSWORD, SCHOOL_NAME
npm run db:migrate            # create the tables
npm run db:seed               # super admin + school profile
npm run build && npm start
```

Then sign in at `/login` as the super admin, fill in the school profile and website text, and create the
school's admin, teacher and guardian accounts. To try the app with sample students, notices and demo logins,
run `npm run db:seed -- --demo` instead.

`db:migrate` and `db:seed` read `.env` and print which database they are writing to. Check it shows your
database host, not "built-in database"; otherwise `DATABASE_URL` is missing from `.env`.

**Existing installation upgrading to this version:** add `SUPERADMIN_PHONE` to `.env`, then run
`npm run db:migrate` and `npm run db:seed`. The seed gives the existing super admin that mobile number as its
login; nothing else is changed.

Without `DATABASE_URL` the app uses an embedded Postgres in `.data/pglite`, which suits one development server
only; production needs a Postgres server.

## Sign-in

Everyone signs in at `/login` with a **mobile number and password** (11 digits starting with 01; Bangla digits
and +880 also work). Five wrong passwords lock that number for 10 minutes. Anyone can change their own password at
`/account`, which also signs out their other devices.

- Guardian logins: on a student's profile, "অভিভাবক লগইন" creates a login for the guardian mobile on record (or
  resets its password) and shows the new password once. All children with that guardian mobile appear in the app.
- Guardian self-registration: at `/register` (linked from `/login`) a guardian enters a student ID, the guardian
  mobile on that student's record, their name and a password. Both must match the record, and the number must not
  already have a login; otherwise ask the office.
- Teacher and staff self-registration: the school admin first adds the person at `/admin/staff` with their mobile
  number (this gives them a staff ID such as T3311260001). They then register at `/register?as=teacher` with that ID, the
  same mobile and a password of their choice. The login stays pending (it cannot sign in) until the school admin
  approves or rejects it on `/admin/staff/<id>`; the staff list shows who is waiting. Run `npm run db:migrate`
  after pulling this change (adds `users.pending`).
- Teacher and staff logins: on `/admin/staff/<id>` (school admin only), the same way.

## Roles

- `super_admin`: the person who installs and runs the system; full control of all data in `/super`, and can also
  open every portal.
- `school_admin` (head teacher), `staff` (office): the management system (`/admin`) and the gate kiosk (`/kiosk`).
  Only the school admin can publish results and create staff logins. Neither can change the school profile or
  website text; only the super admin can.
- `teacher`: the teacher app (`/teacher`), for the classes and subjects the routine gives them. A teacher with the
  `complaints` permission (set in the raw data editor, `users.permissions`) also gets the complaints inbox.
- `president` (managing committee): the complaints inbox only.
- `guardian`: the parent app (`/app`).

## Demo data

`npm run db:seed -- --demo` adds sample teachers, students, routine, exams with marks, fees, attendance,
homework, library books, complaints and these logins (password `demo1234`, or `DEMO_PASSWORD` from `.env`):

| Mobile | Who | Opens |
|---|---|---|
| 01700000001 | Head teacher (school admin) | `/admin` |
| 01700000004 | Office assistant (staff) | `/admin`, `/kiosk` |
| 01700000002 | Teacher (Karim, maths) | `/teacher` |
| 01700000005 | Teacher with the complaints permission (Nasrin) | `/teacher`, `/admin/complaints` |
| 01700000003 | Committee president | `/admin/complaints` |
| 01711000000 | Guardian of Rafi (class 7) and Raisa (class 4) | `/app` |

Don't use `--demo` on a real school's database.

## Super admin (`/super`)

- **School profile**: name, English name, tagline, EIIN, year established, phone, email, address, logo and brand
  colour, used across the website, portals, ID cards and admit cards.
- **Student and staff IDs** are generated when the record is first saved and cannot be edited:
  `S` (student) or `T` (teacher/staff) + the school's EIIN + the last two digits of the year + a 4-digit serial,
  e.g. EIIN 3311 in 2026 gives `S3311260000`, `S3311260001`, … and `T3311260000`, …. The serial restarts at
  `0000` each year. The super admin must enter the EIIN (4–8 digits; Bangla digits are converted) in the school
  profile first; the seed leaves it empty, and until it is set adding a student
  or staff member shows an error. IDs made before this change (e.g. `SS-2026-0001`, `T-001`) keep working.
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
- `src/app/kiosk/` — gate attendance screen (1024×600) for an ID / QR scanner; `src/app/api/device/scan/` — the same for hardware
- `src/components/ui/` — shared primitives: `Button`, `Card`, `Field`, `Chip`, `Icon`, `UploadBox`, `PictureSlot`, `SuccessState`
- `src/components/site/` — website chrome: `SiteHeader`, `SiteFooter`, `PageHero`, `Container`, `Logo`
- `src/components/admin/` — admin sidebar (`nav.ts`), admin primitives (`ui.tsx`: Panel, StatCard, Table, Badge, …),
  and per-screen sections
- `src/components/mobile/Shell.tsx` — phone-app shell shared by the parent and teacher apps:
  `PhoneFrame`, `ScreenTitle`, `TopBar`, `BottomBar`, `TabBar`, `MCard`, `MiniStat`
- `src/components/complaint/rules.ts` — who may see which complaint; used by both the public form and the admin inbox
- `src/components/<page>/` — page-specific interactive sections
- `src/app/super/` — super admin panel; `src/app/login/` — sign-in for every role
- `src/db/` — schema and connection; `drizzle/` — migrations; `scripts/` — migrate and seed
- `src/lib/` — `school.ts` (school profile), `content.ts` (website text), `auth/` (passwords, sessions, role checks), `data/` (queries used by
  pages), `actions/` (server actions), `super/` (raw data editor), `site.ts` (nav), `bn.ts` (Bangla digits, Taka), `cn.ts`

Values in `[square brackets]` are seed placeholders; replace them in the super admin panel.

Every screen reads from and saves to the database. Highlights:

- **Fees**: bills per class, counter payments with numbered receipts (oldest bill paid first). Guardians pay by
  bKash / Nagad / Rocket to the school's number (set by the super admin in website text: `fee.bkash`, `fee.nagad`,
  `fee.rocket`) and submit the transaction ID from the parent app or the public `/fee` page (student ID + guardian
  mobile). The office checks it against the merchant statement and approves it under "অনলাইন পেমেন্ট যাচাই" on
  `/admin/fees`, which creates the receipt.
- **Attendance**: teacher roll call (app) or office roll call (admin); gate scans from the kiosk (`/kiosk`, type
  or scan the ID) or from hardware via `POST /api/device/scan` (header `X-Device-Key: $DEVICE_KEY`, body
  `{"code": "S3311260001", "device": "মেইন গেট"}`; staff use their `T…` code). First scan of the day is
  entry (late after 8:00), a scan 30+ minutes later is exit.
- **Exams**: create an exam, its routine and rooms; seat plan; teachers enter marks (locked once results are
  published); merit list; admit cards (held back for students with dues if chosen), published to the parent app;
  public result lookup on the homepage.
- **Routine** builder with teacher clash detection; it drives the teacher's and guardian's "today" screens and
  which classes and subjects a teacher may mark.
- Students, teachers & staff, notices, homework, library (issue, return, fines), ID cards, admissions (online
  form → review → student), complaints (public form with tracking number → inbox with notes and status;
  nobody sees a complaint about themselves), dashboard.

Not connected yet (need an outside service or hardware):

- SMS: notices and absence messages are saved but not sent.
- A payment gateway: online payments are verified by hand from the transaction ID.
- Bus GPS (`/app/bus`) and the AI study helper (`/app/ai`) show samples and say so.
- Fingerprint readers: anything that can POST to `/api/device/scan` works; the reader must map fingerprints to
  student IDs / staff codes itself.
- Photo upload: picture slots are placeholders.
- Messaging, transport and settings sections of the admin (greyed out).
