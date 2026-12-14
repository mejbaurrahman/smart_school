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

- `src/app/` — routes: `/` (home), `/admission`, `/committee`, `/fee`, `/complaint`
- `src/components/ui/` — shared primitives: `Button`, `Card`, `Field`, `Chip`, `Icon`, `UploadBox`, `PictureSlot`, `SuccessState`
- `src/components/site/` — website chrome: `SiteHeader`, `SiteFooter`, `PageHero`, `Container`, `Logo`
- `src/components/<page>/` — page-specific interactive sections
- `src/lib/` — `site.ts` (nav, school contact details), `bn.ts` (Bangla digits, Taka formatting), `cn.ts`

Values in `[square brackets]` are placeholders to fill with real school details.
Admin (`/admin`), teacher (`/teacher`) and parent app (`/app`) screens are not built yet.
