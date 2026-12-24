import { slugify, type ComboOfferInput } from '@shop/shared';
import { Prisma } from '../generated/prisma/client';
import { AppError } from '../lib/errors';
import type { Db } from '../lib/prisma';
import type { Actor } from './audit.service';
import { recordAudit } from './audit.service';
import { imageOf } from './storefront.service';

export type ComboDeps = { prisma: Db; publicMediaUrl: string };
const select = {
  id: true,
  title: true,
  slug: true,
  description: true,
  imageId: true,
  regularPrice: true,
  offerPrice: true,
  isActive: true,
  image: { select: { path: true, altText: true, width: true, height: true } },
  items: {
    orderBy: { id: 'asc' as const },
    select: {
      quantity: true,
      variant: {
        select: {
          id: true,
          name: true,
          sku: true,
          product: { select: { name: true, slug: true } },
        },
      },
    },
  },
  properties: { orderBy: { sortOrder: 'asc' as const }, select: { name: true, value: true } },
};
type ComboRow = Prisma.ComboOfferGetPayload<{ select: typeof select }>;
const dto = (row: ComboRow, base: string) => ({
  ...row,
  regularPrice: row.regularPrice.toFixed(2),
  offerPrice: row.offerPrice.toFixed(2),
  image: row.image
    ? { ...imageOf(base, row.image), url: imageOf(base, row.image).urls['500'] }
    : null,
  items: row.items.map((item) => ({
    variantId: item.variant.id,
    variantName: item.variant.name,
    sku: item.variant.sku,
    productName: item.variant.product.name,
    productSlug: item.variant.product.slug,
    quantity: item.quantity,
  })),
});

export async function listAdmin(deps: ComboDeps) {
  const rows = await deps.prisma.comboOffer.findMany({ orderBy: { updatedAt: 'desc' }, select });
  return rows.map((row) => dto(row, deps.publicMediaUrl));
}
export async function listPublic(deps: ComboDeps) {
  const rows = await deps.prisma.comboOffer.findMany({
    where: {
      isActive: true,
      items: {
        some: {},
        every: { variant: { isActive: true, product: { status: 'ACTIVE', deletedAt: null } } },
      },
    },
    orderBy: { updatedAt: 'desc' },
    select,
  });
  return rows.map((row) => dto(row, deps.publicMediaUrl));
}
export async function getAdmin(deps: ComboDeps, id: string) {
  const row = await deps.prisma.comboOffer.findUnique({ where: { id }, select });
  if (!row) throw new AppError('NOT_FOUND', 'Combo offer not found');
  return dto(row, deps.publicMediaUrl);
}
export async function listActiveVariants(db: Db) {
  return db.productVariant.findMany({
    where: { isActive: true, product: { status: 'ACTIVE', deletedAt: null } },
    orderBy: [{ product: { name: 'asc' } }, { sortOrder: 'asc' }],
    select: { id: true, name: true, sku: true, product: { select: { name: true, slug: true } } },
    take: 500,
  });
}

async function validate(db: Db, input: ComboOfferInput) {
  if (new Set(input.items.map((i) => i.variantId)).size !== input.items.length)
    throw new AppError('VALIDATION_ERROR', 'Choose each product variant once');
  const count = await db.productVariant.count({
    where: {
      id: { in: input.items.map((i) => i.variantId) },
      isActive: true,
      product: { status: 'ACTIVE', deletedAt: null },
    },
  });
  if (count !== input.items.length)
    throw new AppError('VALIDATION_ERROR', 'Every selected product variant must be active');
  if (input.imageId && !(await db.media.count({ where: { id: input.imageId } })))
    throw new AppError('VALIDATION_ERROR', 'Combo image not found');
}
const writeFields = (input: ComboOfferInput) => ({
  title: input.title,
  slug: input.slug ?? slugify(input.title),
  description: input.description ?? null,
  imageId: input.imageId ?? null,
  regularPrice: input.regularPrice,
  offerPrice: input.offerPrice,
  isActive: input.isActive,
});

export async function create(deps: ComboDeps, actor: Actor, input: ComboOfferInput) {
  await validate(deps.prisma, input);
  try {
    const row = await deps.prisma.comboOffer.create({
      data: {
        ...writeFields(input),
        items: { create: input.items },
        properties: { create: input.properties.map((p, sortOrder) => ({ ...p, sortOrder })) },
      },
      select,
    });
    await recordAudit(deps.prisma, actor, {
      action: 'combo_offer.create',
      entityType: 'combo_offer',
      entityId: row.id,
      after: input,
    });
    return dto(row, deps.publicMediaUrl);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002')
      throw new AppError('VALIDATION_ERROR', 'This combo offer URL is already in use');
    throw error;
  }
}
export async function update(deps: ComboDeps, actor: Actor, id: string, input: ComboOfferInput) {
  await validate(deps.prisma, input);
  const before = await getAdmin(deps, id);
  try {
    const row = await deps.prisma.$transaction(async (tx) => {
      await tx.comboOfferItem.deleteMany({ where: { comboOfferId: id } });
      await tx.comboOfferProperty.deleteMany({ where: { comboOfferId: id } });
      await tx.comboOffer.update({
        where: { id },
        data: writeFields(input),
        select: { id: true },
      });
      await tx.comboOfferItem.createMany({
        data: input.items.map((item) => ({ comboOfferId: id, ...item })),
      });
      if (input.properties.length) {
        await tx.comboOfferProperty.createMany({
          data: input.properties.map((property, sortOrder) => ({
            comboOfferId: id,
            ...property,
            sortOrder,
          })),
        });
      }
      const row = await tx.comboOffer.findUniqueOrThrow({ where: { id }, select });
      await recordAudit(tx, actor, {
        action: 'combo_offer.update',
        entityType: 'combo_offer',
        entityId: id,
        before,
        after: input,
      });
      return row;
    });
    return dto(row, deps.publicMediaUrl);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002')
      throw new AppError('VALIDATION_ERROR', 'This combo offer URL is already in use');
    throw error;
  }
}
export async function remove(db: Db, actor: Actor, id: string) {
  const before = await db.comboOffer.findUnique({
    where: { id },
    select: { title: true, slug: true },
  });
  if (!before) throw new AppError('NOT_FOUND', 'Combo offer not found');
  await db.$transaction(async (tx) => {
    await tx.comboOffer.delete({ where: { id } });
    await recordAudit(tx, actor, {
      action: 'combo_offer.delete',
      entityType: 'combo_offer',
      entityId: id,
      before,
    });
  });
}
