# স্মার্ট স্কুল (Smart School)

School website and management system for classes 1–10, built from the Smart School design canvas.

## Stack

- Next.js (App Router) + React + TypeScript
- Tailwind CSS v4; design tokens (colors, fonts) live in `src/app/globals.css`
- Fonts: Anek Bangla (headings) and Hind Siliguri (body) via `next/font`

## Run

```bash
npm install
npm run dev
```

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
- `src/lib/` — `site.ts` (nav, school contact details), `bn.ts` (Bangla digits, Taka formatting), `cn.ts`

Values in `[square brackets]` are placeholders to fill with real school details.
Admin screens show sample data (marked নমুনা ডেটা) until a database is connected; buttons that would save,
send SMS or print are visual only.
The parent and teacher apps are mobile web screens (centred at phone width on larger displays). The AI helper
is not connected to a model yet; new questions get a placeholder reply.
Not built yet: messaging (parent app tab, teacher "অভিভাবক মেসেজ"), and the admin teachers & staff, transport
and settings sections (greyed out).
