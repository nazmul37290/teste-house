import type { CreateImportRequestInput, ImportRequestStatus } from '@shop/shared';
import type { Db } from '../lib/prisma';

export function createImportRequest(
  prisma: Db,
  input: CreateImportRequestInput,
  photoId: string | null,
) {
  return prisma.importRequest.create({
    data: { ...input, photoId },
    select: { id: true, status: true, createdAt: true },
  });
}

export function listImportRequests(
  prisma: Db,
  query: {
    status: ImportRequestStatus | 'ALL';
    q?: string;
    page: number;
    pageSize: number;
  },
) {
  const where = {
    ...(query.status !== 'ALL' ? { status: query.status } : {}),
    ...(query.q
      ? {
          OR: [
            { fullName: { contains: query.q, mode: 'insensitive' as const } },
            { phone: { contains: query.q } },
            { productName: { contains: query.q, mode: 'insensitive' as const } },
            { deliveryCity: { contains: query.q, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  };
  return Promise.all([
    prisma.importRequest.findMany({
      where,
      select: {
        id: true,
        fullName: true,
        phone: true,
        email: true,
        profile: true,
        deliveryCity: true,
        deliveryAddress: true,
        productName: true,
        category: true,
        origin: true,
        productUrl: true,
        orderQuantity: true,
        quantityUnit: true,
        estimatedWeightKg: true,
        freightMode: true,
        customsHandling: true,
        notes: true,
        status: true,
        createdAt: true,
        photo: { select: { path: true, altText: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
    }),
    prisma.importRequest.count({ where }),
  ]);
}
