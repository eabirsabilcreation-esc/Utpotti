# Utpotti

বাংলাদেশি গুড়ের ই-কমার্স স্টোরের Source of Truth repository।

- Production domain: https://utpotti.vercel.app
- Framework: Next.js 15.5.29 / React 19
- Database: PostgreSQL (Neon)
- ORM: Prisma 6
- Vercel project: `utpotti`
- Application root directory: `src/` (package.json and Next.js app are inside this directory)
- Git branch: `main`

## Recovery record

The original Vercel deployment exposed 27 source-file entries. The content endpoint returned complete content for 20 files; 7 larger files were truncated by the retrieval interface and have been reconstructed. The reconstructed files are:
- `src/app/admin/page.jsx`
- `src/app/api/checkout/route.js`
- `src/app/checkout/page.jsx`
- `src/app/globals.css`
- `src/app/store.jsx`
- `src/prisma/schema.prisma`
- `src/prisma/seed.js`

The reconstructed application passes Prisma schema syntax validation, Prisma Client generation, and a Next.js production build in an isolated sandbox. This does **not** prove compatibility with the live Neon database or production checkout. The live database schema has not yet been introspected.

## Critical database safety

The canonical application schema is `src/prisma/schema.prisma`. It is reconstructed from the available source and code references, and is **not yet verified against the live Neon database**. Do not run `prisma db push`, migrations, seed scripts, or destructive database operations until a read-only Neon schema inspection has been completed and differences reviewed.

## Business rules recorded

- Six products; baseline price BDT 450 per 1 kg.
- Offer: four distinct product types, at least one 1 kg unit each, BDT 200 discount once per order.
- Delivery: BDT 100 throughout Rajshahi district (all upazilas and city corporation); BDT 150 outside Rajshahi district.
- Affiliate commission target: 10% of merchandise subtotal after discount, excluding delivery; payable only after a verified successful/delivered order. Affiliate implementation remains pending.

## Environment and security

Use `.env.example` as a key list only. Never commit real credentials, database URLs, admin password hashes, OTP/API keys, or payment secrets. The repository is currently public; switch it to private in GitHub repository Settings if source confidentiality is required.

## Launch blockers

- [ ] Introspect live Neon schema read-only and reconcile Prisma models.
- [ ] Confirm production environment variables and admin password hash without exposing secrets.
- [ ] Implement and test Supreme Admin / Admin / Affiliate permissions.
- [ ] Add genuine product photos and set actual inventory.
- [ ] Configure official bKash/Nagad merchant integrations and verified callbacks.
- [ ] Configure email/SMS OTP providers.
- [ ] Run database-backed end-to-end checkout, stock concurrency, admin, affiliate and payment tests.
- [ ] Review Vercel Hobby plan suitability and production security before launch.
