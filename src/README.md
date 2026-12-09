# Utpotti Application

Next.js 15.5.29, Prisma ORM 6, PostgreSQL (Neon-compatible).

## Current application behavior
- Six requested products, baseline BDT 450 per 1kg; initial stock remains zero until actual inventory is supplied.
- Four distinct 1kg product types qualify for a BDT 200 discount once per order.
- Rajshahi district delivery is BDT 100; outside Rajshahi district is BDT 150.
- Checkout accepts COD only. bKash/Nagad remain disabled until official merchant credentials and signed callback/status verification are configured.
- Order tracking uses order number and phone.
- Catalogue artwork is CSS illustration, not actual product photography.

## Database warning
`prisma/schema.prisma` is reconstructed from available deployment files and code references. It passed Prisma syntax validation and client generation, but it has **not** been compared with the live Neon schema. Do not run `prisma db push`, migrations, or `npm run db:seed` against production until a read-only schema inspection and reconciliation are complete.

## Environment
Required: `DATABASE_URL`, `AUTH_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD_HASH`.
Delivery fallback values: `DELIVERY_INSIDE_RAJSHAHI_BDT=100`, `DELIVERY_OUTSIDE_RAJSHAHI_BDT=150`.
Never commit real environment values or secrets.

## Validation already performed
- `npx prisma format`
- `npx prisma validate` (with a dummy local URL; validates schema syntax only)
- `npx prisma generate`
- `npm run build` (Next.js production build succeeded in an isolated sandbox)
- Basic page smoke test: `/`, `/admin`, `/cart`, `/checkout`, `/track-order` returned HTTP 200.
- Database-backed checkout has not been tested; sandbox had no database credentials.

## Before launch
Set actual stock, configure admin security, add owned/licensed product images, complete database reconciliation, integrate payment providers, configure OTP, and run end-to-end tests.


## Affiliate system (development branch)

- Affiliate signup: `/affiliate`
- Referral link: `/ref/CODE`
- Commission: 10% of product subtotal after offer discount; delivery is excluded.
- Commission is approved only when an order is marked DELIVERED.
- Cancellation/refund reverses unpaid commissions; if a commission was already paid, a negative ledger adjustment offsets future payouts.
- Payout requests require at least BDT 500 net approved balance and are manually approved by Admin.
- Admin screens: `/admin/team` (Supreme Admin only) and `/admin/affiliates`.

## Database migration warning

The affiliate models are additive. Before using affiliate signup, checkout attribution, commissions or payouts against the live database:
1. Take a Neon database snapshot/backup.
2. Verify the existing live schema against `prisma/schema.prisma`.
3. Review and apply `prisma/manual-migrations/20261209_affiliate_system.sql`.
4. Run authenticated end-to-end tests in Preview before Production release.

The migration is intentionally manual; no production database migration is executed during build/deploy.
