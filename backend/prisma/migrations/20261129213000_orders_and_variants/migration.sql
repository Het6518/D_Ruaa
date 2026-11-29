ALTER TABLE "Product" ADD COLUMN "variants" JSONB;
CREATE TABLE "Order" (
  "id" TEXT PRIMARY KEY,
  "fingerprint" TEXT NOT NULL,
  "gateway_id" TEXT NOT NULL UNIQUE,
  "key_id" TEXT NOT NULL,
  "mode" TEXT NOT NULL,
  "items" JSONB NOT NULL,
  "customer" JSONB NOT NULL,
  "subtotal" INTEGER NOT NULL,
  "shipping" INTEGER NOT NULL,
  "amount" INTEGER NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "payment_id" TEXT UNIQUE,
  "inventoryIssue" BOOLEAN NOT NULL DEFAULT false,
  "fulfilledAt" TIMESTAMP(3)
);
CREATE INDEX "Order_created_at_idx" ON "Order"("created_at");
