ALTER TABLE "cart_items" ALTER COLUMN "variantId" DROP NOT NULL;
ALTER TABLE "cart_items" ADD COLUMN "comboOfferId" UUID;
ALTER TABLE "cart_items" ADD CONSTRAINT "cart_items_comboOfferId_fkey"
  FOREIGN KEY ("comboOfferId") REFERENCES "combo_offers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "cart_items" ADD CONSTRAINT "cart_items_one_item_type_check"
  CHECK (("variantId" IS NOT NULL)::int + ("comboOfferId" IS NOT NULL)::int = 1);
CREATE UNIQUE INDEX "cart_items_cartId_comboOfferId_key" ON "cart_items"("cartId", "comboOfferId");

ALTER TABLE "order_items" ADD COLUMN "comboOfferId" UUID;
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_comboOfferId_fkey"
  FOREIGN KEY ("comboOfferId") REFERENCES "combo_offers"("id") ON DELETE SET NULL ON UPDATE CASCADE;
CREATE INDEX "order_items_comboOfferId_idx" ON "order_items"("comboOfferId");

CREATE TABLE "order_item_components" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "orderItemId" UUID NOT NULL,
  "variantId" UUID NOT NULL,
  "quantity" INTEGER NOT NULL,
  CONSTRAINT "order_item_components_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "order_item_components_quantity_check" CHECK ("quantity" > 0),
  CONSTRAINT "order_item_components_orderItemId_fkey" FOREIGN KEY ("orderItemId") REFERENCES "order_items"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "order_item_components_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "product_variants"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "order_item_components_orderItemId_variantId_key" ON "order_item_components"("orderItemId", "variantId");
CREATE INDEX "order_item_components_variantId_idx" ON "order_item_components"("variantId");
