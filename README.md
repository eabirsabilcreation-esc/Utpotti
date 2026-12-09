# Utpotti

বাংলাদেশি খাঁটি গুড়ের ই-কমার্স স্টোর।

- Production: https://utpotti.vercel.app
- Framework: Next.js 15 / React 19
- Database: PostgreSQL (Neon)
- ORM: Prisma 6
- Primary branch: main

## Recovery status

This repository is the source-control home for the Utpotti project. The original Vercel deployment exposes a deployment file tree, but its source-file-content endpoint truncates larger files. Therefore, the original complete application source has **not** yet been recovered into this repository.

The Prisma schema in `prisma/schema.prisma` is a reconstructed foundation, not a verified copy of the live database schema. Do not run `prisma db push`, migrations, or destructive database operations until it has been compared with the actual Neon schema and the application code.

## Business rules recorded

- Product price baseline: BDT 450 per kg.
- Offer: buy four distinct 1 kg product types and receive BDT 200 off.
- Delivery: BDT 100 within Rajshahi district; BDT 150 outside Rajshahi district.
- Affiliate commission: 10% of merchandise subtotal after discount, excluding delivery; payable only after a successful/delivered order.

## Required environment

See `.env.example`. Never commit real secrets, database credentials, payment credentials, or password hashes.

## Recovery checklist

- [ ] Recover complete original source files from a reliable source.
- [ ] Compare reconstructed Prisma models with Neon database schema.
- [ ] Validate all API routes and checkout flows.
- [ ] Configure and test bKash/Nagad merchant credentials.
- [ ] Configure secure admin password hash and recovery/OTP providers.
- [ ] Set real inventory before accepting orders.
- [ ] Run end-to-end tests before production changes.
