CREATE TYPE "ImporterProfile" AS ENUM (
  'ECOMMERCE_MERCHANT',
  'WHOLESALER_DISTRIBUTOR',
  'MEDICAL_CLINIC',
  'RETAIL_SHOP',
  'INDIVIDUAL_IMPORTER',
  'CORPORATE_ENTERPRISE'
);

CREATE TYPE "ImportProductCategory" AS ENUM (
  'CONSUMER_ELECTRONICS',
  'HEALTH_SUPPLEMENTS',
  'MEDICAL_DEVICES',
  'GARMENT',
  'FOOD_SPICES',
  'BEAUTY_COSMETICS',
  'MACHINERY_TOOLS',
  'APPAREL_TEXTILES',
  'GENERAL_COMMERCIAL'
);

CREATE TYPE "ImportOrigin" AS ENUM (
  'CHINA',
  'UNITED_STATES',
  'JAPAN',
  'UAE',
  'GERMANY_EUROPE',
  'SOUTH_KOREA',
  'THAILAND',
  'UNITED_KINGDOM',
  'INDIA',
  'OTHER'
);

CREATE TYPE "ImportQuantityUnit" AS ENUM (
  'PIECES',
  'CARTONS',
  'KILOGRAMS',
  'CUBIC_METERS',
  'CONTAINER_20FT',
  'CONTAINER_40FT',
  'BOTTLES_PACKS'
);

CREATE TYPE "ImportFreightMode" AS ENUM (
  'AIR_CARGO_EXPRESS',
  'REGULAR_AIR_CARGO',
  'SEA_FREIGHT_LCL',
  'SEA_FREIGHT_PARTIAL_CONTAINER',
  'SEA_FREIGHT_FCL',
  'INDIA_LAND_TRANSIT'
);

CREATE TYPE "ImportCustomsHandling" AS ENUM (
  'DOORSTEP_CLEARANCE',
  'PORT_CLEARANCE_ONLY',
  'FREIGHT_FORWARDING_ONLY'
);

CREATE TYPE "ImportRequestStatus" AS ENUM (
  'PENDING',
  'CONTACTED',
  'CONNECTED',
  'QUOTED',
  'IN_PROGRESS',
  'COMPLETED',
  'DECLINED'
);

CREATE TABLE "import_requests" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "fullName" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "email" TEXT,
  "profile" "ImporterProfile" NOT NULL,
  "deliveryCity" TEXT NOT NULL,
  "deliveryAddress" TEXT NOT NULL,
  "productName" TEXT NOT NULL,
  "category" "ImportProductCategory" NOT NULL,
  "origin" "ImportOrigin" NOT NULL,
  "productUrl" TEXT,
  "orderQuantity" DECIMAL(12,3) NOT NULL,
  "quantityUnit" "ImportQuantityUnit" NOT NULL,
  "estimatedWeightKg" DECIMAL(11,3),
  "freightMode" "ImportFreightMode" NOT NULL,
  "customsHandling" "ImportCustomsHandling" NOT NULL,
  "photoId" UUID,
  "notes" TEXT,
  "status" "ImportRequestStatus" NOT NULL DEFAULT 'PENDING',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "import_requests_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "chk_import_request_quantity_positive" CHECK ("orderQuantity" > 0),
  CONSTRAINT "chk_import_request_weight_positive" CHECK ("estimatedWeightKg" IS NULL OR "estimatedWeightKg" > 0),
  CONSTRAINT "import_requests_photoId_fkey" FOREIGN KEY ("photoId") REFERENCES "media"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX "import_requests_status_createdAt_idx" ON "import_requests"("status", "createdAt");
CREATE INDEX "import_requests_phone_createdAt_idx" ON "import_requests"("phone", "createdAt");
