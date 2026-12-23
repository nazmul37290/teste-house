import { z } from 'zod';
import { normalizePhone } from './phone';

export const IMPORTER_PROFILES = [
  'ECOMMERCE_MERCHANT',
  'WHOLESALER_DISTRIBUTOR',
  'MEDICAL_CLINIC',
  'RETAIL_SHOP',
  'INDIVIDUAL_IMPORTER',
  'CORPORATE_ENTERPRISE',
] as const;

export const IMPORT_PRODUCT_CATEGORIES = [
  'CONSUMER_ELECTRONICS',
  'HEALTH_SUPPLEMENTS',
  'MEDICAL_DEVICES',
  'GARMENT',
  'FOOD_SPICES',
  'BEAUTY_COSMETICS',
  'MACHINERY_TOOLS',
  'APPAREL_TEXTILES',
  'GENERAL_COMMERCIAL',
] as const;

export const IMPORT_ORIGINS = [
  'CHINA',
  'UNITED_STATES',
  'JAPAN',
  'UAE',
  'GERMANY_EUROPE',
  'SOUTH_KOREA',
  'THAILAND',
  'UNITED_KINGDOM',
  'INDIA',
  'OTHER',
] as const;

export const IMPORT_QUANTITY_UNITS = [
  'PIECES',
  'CARTONS',
  'KILOGRAMS',
  'CUBIC_METERS',
  'CONTAINER_20FT',
  'CONTAINER_40FT',
  'BOTTLES_PACKS',
] as const;

export const IMPORT_FREIGHT_MODES = [
  'AIR_CARGO_EXPRESS',
  'REGULAR_AIR_CARGO',
  'SEA_FREIGHT_LCL',
  'SEA_FREIGHT_PARTIAL_CONTAINER',
  'SEA_FREIGHT_FCL',
  'INDIA_LAND_TRANSIT',
] as const;

export const IMPORT_CUSTOMS_HANDLING = [
  'DOORSTEP_CLEARANCE',
  'PORT_CLEARANCE_ONLY',
  'FREIGHT_FORWARDING_ONLY',
] as const;

export const IMPORT_REQUEST_STATUSES = [
  'PENDING',
  'CONTACTED',
  'CONNECTED',
  'QUOTED',
  'IN_PROGRESS',
  'COMPLETED',
  'DECLINED',
] as const;

const positiveDecimal = (maxIntegerDigits: number) =>
  z
    .string()
    .trim()
    .regex(new RegExp(`^\\d{1,${maxIntegerDigits}}(?:\\.\\d{1,3})?$`), 'Enter a valid amount')
    .refine((value) => Number(value) > 0, 'Must be greater than zero');

const optionalProductUrl = z
  .union([z.literal(''), z.url().max(1000)])
  .refine((value) => {
    if (!value) return true;
    return /^https?:\/\//i.test(value);
  }, 'Use an http:// or https:// product link')
  .transform((value) => value || null);

export const createImportRequestSchema = z.strictObject({
  fullName: z.string().trim().min(2).max(120),
  phone: z
    .string()
    .trim()
    .min(1)
    .transform((value, ctx) => {
      const normalized = normalizePhone(value);
      if (!normalized) {
        ctx.addIssue({ code: 'custom', message: 'Enter a valid Bangladesh mobile number' });
        return z.NEVER;
      }
      return normalized;
    }),
  email: z
    .union([z.literal(''), z.email().max(254)])
    .optional()
    .transform((value) => (value ? value.toLowerCase() : null)),
  profile: z.enum(IMPORTER_PROFILES),
  deliveryCity: z.string().trim().min(2).max(100),
  deliveryAddress: z.string().trim().min(5).max(500),
  productName: z.string().trim().min(2).max(200),
  category: z.enum(IMPORT_PRODUCT_CATEGORIES),
  origin: z.enum(IMPORT_ORIGINS),
  productUrl: optionalProductUrl.optional(),
  orderQuantity: positiveDecimal(9),
  quantityUnit: z.enum(IMPORT_QUANTITY_UNITS),
  estimatedWeightKg: z
    .union([z.literal(''), positiveDecimal(8)])
    .optional()
    .transform((value) => (value || null) as string | null),
  freightMode: z.enum(IMPORT_FREIGHT_MODES),
  customsHandling: z.enum(IMPORT_CUSTOMS_HANDLING),
  notes: z
    .string()
    .trim()
    .max(3000)
    .optional()
    .transform((value) => value || null),
});

export const updateImportRequestStatusSchema = z.strictObject({
  status: z.enum(IMPORT_REQUEST_STATUSES),
});

export const adminImportRequestListSchema = z.object({
  status: z.union([z.enum(IMPORT_REQUEST_STATUSES), z.literal('ALL')]).default('PENDING'),
  q: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).max(500).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateImportRequestInput = z.output<typeof createImportRequestSchema>;
export type ImportRequestStatus = (typeof IMPORT_REQUEST_STATUSES)[number];
