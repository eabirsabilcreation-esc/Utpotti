# Utpotti Recovery Manifest

Recovery source: Vercel production deployment `dpl_738QP7pDQ8aN2zxAk1UEhZ8djrmL`.
Repository snapshot: branch `recovery/phase-1-2` created from the recovery commits on `main`.

## File provenance

| File | Status |
|---|---|
| `src/README.md` | Recovered from Vercel; documentation updated |
| `src/app/admin/page.jsx` | Reconstructed because Vercel content response was truncated |
| `src/app/api/admin/login/route.js` | Recovered from Vercel |
| `src/app/api/admin/orders/[id]/route.js` | Recovered from Vercel |
| `src/app/api/admin/overview/route.js` | Recovered from Vercel |
| `src/app/api/admin/products/[id]/route.js` | Recovered from Vercel |
| `src/app/api/admin/settings/route.js` | Recovered, then corrected to Rajshahi district delivery keys |
| `src/app/api/checkout/route.js` | Reconstructed because Vercel content response was truncated |
| `src/app/api/orders/track/route.js` | Recovered from Vercel |
| `src/app/api/payments/bkash/route.js` | Recovered from Vercel; provider remains disabled/stub |
| `src/app/api/payments/nagad/route.js` | Recovered from Vercel; provider remains disabled/stub |
| `src/app/cart/page.jsx` | Recovered from Vercel |
| `src/app/checkout/page.jsx` | Reconstructed because Vercel content response was truncated; district selection added |
| `src/app/globals.css` | Reconstructed because Vercel content response was truncated |
| `src/app/layout.jsx` | Recovered from Vercel |
| `src/app/order/[orderNo]/page.jsx` | Recovered from Vercel |
| `src/app/page.jsx` | Recovered from Vercel |
| `src/app/store.jsx` | Reconstructed because Vercel content response was truncated |
| `src/app/track-order/page.jsx` | Recovered from Vercel |
| `src/lib/auth.js` | Recovered from Vercel |
| `src/lib/catalog.js` | Recovered from Vercel |
| `src/lib/pricing.js` | Recovered from Vercel |
| `src/lib/prisma.js` | Recovered from Vercel |
| `src/next.config.mjs` | Recovered from Vercel |
| `src/package.json` | Recovered, then removed the unsafe `db:push` shortcut pending database verification |
| `src/prisma/schema.prisma` | Reconstructed from the visible original schema prefix and code references; not yet introspected against Neon |
| `src/prisma/seed.js` | Reconstructed because Vercel content response was truncated |

## Validation

- Prisma formatting and schema syntax validation: passed using a dummy local connection string. This does not connect to Neon.
- Prisma Client generation: passed.
- Next.js production build: passed in an isolated Vercel sandbox.
- Basic HTTP smoke test: `/`, `/admin`, `/cart`, `/checkout`, and `/track-order` returned HTTP 200.
- Database-backed checkout: not tested; the sandbox did not have production database credentials.
- Live Neon schema comparison: pending. Do not run `db push`, migrations, or seed against production before this check.
- Production deployment was not modified during this recovery.

## Security notes

- No production secrets or decrypted environment values were committed.
- GitHub repository visibility is currently public. Make it private in GitHub Settings if the source must be confidential.
- `npm audit` currently reports 6 dependency advisories (5 high, 1 moderate). A non-forced `npm audit fix` did not resolve them; no breaking dependency upgrade was applied.
