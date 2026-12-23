DROP TABLE IF EXISTS "combo_components";
ALTER TABLE "products" DROP COLUMN IF EXISTS "isComboOffer";

CREATE TABLE "combo_offers" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "title" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "description" TEXT,
  "imageId" UUID,
  "regularPrice" DECIMAL(12,2) NOT NULL,
  "offerPrice" DECIMAL(12,2) NOT NULL,
  "isActive" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "combo_offers_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "combo_offers_price_check" CHECK ("offerPrice" >= 0 AND "regularPrice" > "offerPrice"),
  CONSTRAINT "combo_offers_imageId_fkey" FOREIGN KEY ("imageId") REFERENCES "media"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "combo_offers_slug_key" ON "combo_offers"("slug");
CREATE INDEX "combo_offers_isActive_createdAt_idx" ON "combo_offers"("isActive", "createdAt");

CREATE TABLE "combo_offer_items" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "comboOfferId" UUID NOT NULL,
  "variantId" UUID NOT NULL,
  "quantity" INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT "combo_offer_items_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "combo_offer_items_quantity_check" CHECK ("quantity" > 0),
  CONSTRAINT "combo_offer_items_comboOfferId_fkey" FOREIGN KEY ("comboOfferId") REFERENCES "combo_offers"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "combo_offer_items_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "product_variants"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "combo_offer_items_comboOfferId_variantId_key" ON "combo_offer_items"("comboOfferId", "variantId");
CREATE INDEX "combo_offer_items_variantId_idx" ON "combo_offer_items"("variantId");

CREATE TABLE "combo_offer_properties" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "comboOfferId" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "value" TEXT NOT NULL,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "combo_offer_properties_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "combo_offer_properties_comboOfferId_fkey" FOREIGN KEY ("comboOfferId") REFERENCES "combo_offers"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "combo_offer_properties_comboOfferId_sortOrder_idx" ON "combo_offer_properties"("comboOfferId", "sortOrder");

INSERT INTO "permissions" ("id", "key", "module", "description")
VALUES (gen_random_uuid(), 'combo_offers.manage', 'products', 'Create and manage combo offers')
ON CONFLICT ("key") DO NOTHING;
INSERT INTO "role_permissions" ("roleId", "permissionId")
SELECT r."id", p."id" FROM "roles" r CROSS JOIN "permissions" p
WHERE r."name" = 'Manager' AND p."key" = 'combo_offers.manage'
ON CONFLICT ("roleId", "permissionId") DO NOTHING;
