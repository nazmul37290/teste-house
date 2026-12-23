import { z } from 'zod';
import { moneySchema, slugSchema } from './catalog-schemas';

export const comboOfferSchema = z
  .strictObject({
    title: z.string().trim().min(2).max(150),
    slug: slugSchema.optional(),
    description: z.string().trim().max(5000).nullable().optional(),
    imageId: z.uuid().nullable().optional(),
    regularPrice: moneySchema,
    offerPrice: moneySchema,
    isActive: z.boolean().default(false),
    items: z
      .array(z.strictObject({ variantId: z.uuid(), quantity: z.number().int().min(1).max(100) }))
      .min(2)
      .max(20),
    properties: z
      .array(
        z.strictObject({
          name: z.string().trim().min(1).max(80),
          value: z.string().trim().min(1).max(250),
        }),
      )
      .max(30)
      .default([]),
  })
  .refine((v) => Number(v.offerPrice) < Number(v.regularPrice), {
    path: ['offerPrice'],
    message: 'Offer price must be less than regular price',
  });
export type ComboOfferInput = z.output<typeof comboOfferSchema>;
