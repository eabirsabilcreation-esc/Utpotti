-- Utpotti additive affiliate-system migration.
-- Apply only after taking a Neon snapshot/backup and confirming the live schema.
-- This script intentionally does not alter or drop existing columns/tables.

CREATE TABLE IF NOT EXISTS "Affiliate" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "phone" TEXT,
  "passwordHash" TEXT NOT NULL,
  "code" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'ACTIVE',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Affiliate_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "Affiliate_email_key" ON "Affiliate"("email");
CREATE UNIQUE INDEX IF NOT EXISTS "Affiliate_code_key" ON "Affiliate"("code");
CREATE INDEX IF NOT EXISTS "Affiliate_status_createdAt_idx" ON "Affiliate"("status","createdAt");

CREATE TABLE IF NOT EXISTS "AffiliateClick" (
  "id" TEXT NOT NULL,
  "affiliateId" TEXT NOT NULL,
  "visitorHash" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AffiliateClick_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "AffiliateClick_affiliateId_createdAt_idx" ON "AffiliateClick"("affiliateId","createdAt");
CREATE INDEX IF NOT EXISTS "AffiliateClick_affiliateId_visitorHash_idx" ON "AffiliateClick"("affiliateId","visitorHash");

CREATE TABLE IF NOT EXISTS "AffiliateCommission" (
  "id" TEXT NOT NULL,
  "affiliateId" TEXT NOT NULL,
  "orderId" TEXT NOT NULL,
  "amountBdt" INTEGER NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'PENDING',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "AffiliateCommission_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "AffiliateCommission_orderId_key" ON "AffiliateCommission"("orderId");
CREATE INDEX IF NOT EXISTS "AffiliateCommission_affiliateId_status_createdAt_idx" ON "AffiliateCommission"("affiliateId","status","createdAt");

CREATE TABLE IF NOT EXISTS "AffiliatePayout" (
  "id" TEXT NOT NULL,
  "affiliateId" TEXT NOT NULL,
  "amountBdt" INTEGER NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'REQUESTED',
  "note" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "AffiliatePayout_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "AffiliatePayout_affiliateId_status_createdAt_idx" ON "AffiliatePayout"("affiliateId","status","createdAt");

CREATE TABLE IF NOT EXISTS "AffiliatePayoutCommission" (
  "id" TEXT NOT NULL,
  "payoutId" TEXT NOT NULL,
  "commissionId" TEXT NOT NULL,
  CONSTRAINT "AffiliatePayoutCommission_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "AffiliatePayoutCommission_payoutId_commissionId_key" ON "AffiliatePayoutCommission"("payoutId","commissionId");
CREATE UNIQUE INDEX IF NOT EXISTS "AffiliatePayoutCommission_commissionId_key" ON "AffiliatePayoutCommission"("commissionId");

CREATE TABLE IF NOT EXISTS "AffiliateAdjustment" (
  "id" TEXT NOT NULL,
  "affiliateId" TEXT NOT NULL,
  "orderId" TEXT NOT NULL,
  "amountBdt" INTEGER NOT NULL,
  "reason" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'PENDING',
  "payoutId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AffiliateAdjustment_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "AffiliateAdjustment_orderId_key" ON "AffiliateAdjustment"("orderId");
CREATE INDEX IF NOT EXISTS "AffiliateAdjustment_affiliateId_status_createdAt_idx" ON "AffiliateAdjustment"("affiliateId","status","createdAt");

ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "affiliateId" TEXT;

DO $$ BEGIN
  ALTER TABLE "Order" ADD CONSTRAINT "Order_affiliateId_fkey"
    FOREIGN KEY ("affiliateId") REFERENCES "Affiliate"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE "AffiliateClick" ADD CONSTRAINT "AffiliateClick_affiliateId_fkey"
    FOREIGN KEY ("affiliateId") REFERENCES "Affiliate"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE "AffiliateCommission" ADD CONSTRAINT "AffiliateCommission_affiliateId_fkey"
    FOREIGN KEY ("affiliateId") REFERENCES "Affiliate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE "AffiliateCommission" ADD CONSTRAINT "AffiliateCommission_orderId_fkey"
    FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE "AffiliatePayout" ADD CONSTRAINT "AffiliatePayout_affiliateId_fkey"
    FOREIGN KEY ("affiliateId") REFERENCES "Affiliate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE "AffiliatePayoutCommission" ADD CONSTRAINT "AffiliatePayoutCommission_payoutId_fkey"
    FOREIGN KEY ("payoutId") REFERENCES "AffiliatePayout"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE "AffiliatePayoutCommission" ADD CONSTRAINT "AffiliatePayoutCommission_commissionId_fkey"
    FOREIGN KEY ("commissionId") REFERENCES "AffiliateCommission"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE "AffiliateAdjustment" ADD CONSTRAINT "AffiliateAdjustment_affiliateId_fkey"
    FOREIGN KEY ("affiliateId") REFERENCES "Affiliate"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE "AffiliateAdjustment" ADD CONSTRAINT "AffiliateAdjustment_orderId_fkey"
    FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$ BEGIN
  ALTER TABLE "AffiliateAdjustment" ADD CONSTRAINT "AffiliateAdjustment_payoutId_fkey"
    FOREIGN KEY ("payoutId") REFERENCES "AffiliatePayout"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
