ALTER TABLE "combo_components" ADD COLUMN "variantId" UUID;

UPDATE "combo_components" AS cc
SET "variantId" = (
  SELECT v."id" FROM "product_variants" AS v
  WHERE v."productId" = cc."productId" AND v."isActive"
  ORDER BY v."sortOrder", v."createdAt", v."id" LIMIT 1
);

DELETE FROM "combo_components" WHERE "variantId" IS NULL;
ALTER TABLE "combo_components" ALTER COLUMN "variantId" SET NOT NULL;
ALTER TABLE "combo_components" DROP CONSTRAINT "combo_components_productId_fkey";
ALTER TABLE "combo_components" DROP CONSTRAINT "combo_components_not_self_check";
DROP INDEX "combo_components_comboProductId_productId_key";
DROP INDEX "combo_components_productId_idx";
ALTER TABLE "combo_components" DROP COLUMN "productId";
ALTER TABLE "combo_components" ADD CONSTRAINT "combo_components_variantId_fkey"
  FOREIGN KEY ("variantId") REFERENCES "product_variants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE UNIQUE INDEX "combo_components_comboProductId_variantId_key" ON "combo_components"("comboProductId", "variantId");
CREATE INDEX "combo_components_variantId_idx" ON "combo_components"("variantId");
