# Utpotti E-commerce
Next.js 15.5.29, Prisma ORM 6, PostgreSQL (Neon-compatible).
Products: six requested SKUs, initial price BDT 450 per 1kg. Initial stock is zero intentionally; admin must enter actual inventory.
Offer: four distinct product IDs, one 1kg unit each, BDT 200 discount once per order. Server recalculates prices, offer and stock in a serializable transaction.
Required Vercel environment variables: DATABASE_URL, AUTH_SECRET (strong random secret), ADMIN_EMAIL, ADMIN_PASSWORD_HASH (bcrypt hash).
Database setup: npm install; npx prisma db push; npm run db:seed.
Admin login at /admin. Delivery charges must be configured by Admin in the dashboard. Stock must be entered before accepting orders.
COD checkout and phone/order-number tracking are implemented. bKash/Nagad remain disabled until official merchant API credentials, signed callback validation and provider status verification are configured. Never mark payment paid from a browser redirect.
The initial catalogue artwork is CSS-generated illustration, not actual product photography. Replace with owned/licensed product photos before public launch.
This is not production-ready until database, secrets, delivery fees, inventory, payment credentials and end-to-end QA are complete.