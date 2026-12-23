ALTER TABLE "products"
  ADD COLUMN "isComboOffer" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "isDiscounted" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "isEventProduct" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "isFreshProduct" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "isDoctorSuggested" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "isVitaminProduct" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "isHealthyProduct" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "isDryProduct" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "isGroceryProduct" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "isLiquidProduct" BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE "combo_components" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "comboProductId" UUID NOT NULL,
  "productId" UUID NOT NULL,
  "quantity" INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT "combo_components_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "combo_components_quantity_check" CHECK ("quantity" > 0),
  CONSTRAINT "combo_components_not_self_check" CHECK ("comboProductId" <> "productId"),
  CONSTRAINT "combo_components_comboProductId_fkey" FOREIGN KEY ("comboProductId") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "combo_components_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "combo_components_comboProductId_productId_key" ON "combo_components"("comboProductId", "productId");
CREATE INDEX "combo_components_productId_idx" ON "combo_components"("productId");
