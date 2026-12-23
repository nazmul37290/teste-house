import {
  MEDIA_WIDTHS,
  mediaUrl,
  type CreateImportRequestInput,
  type ImportRequestStatus,
} from '@shop/shared';
import type { Deps } from '../deps';
import type { Db } from '../lib/prisma';
import { listImportRequests, createImportRequest } from '../repositories/import-request.repository';
import { recordAudit, type Actor } from './audit.service';
import { uploadMedia } from './media.service';
import { notFound } from './taxonomy-common';

type ImportRequestDeps = Pick<Deps, 'prisma' | 'storage' | 'publicMediaUrl'>;

export async function submitImportRequest(
  deps: ImportRequestDeps,
  input: CreateImportRequestInput,
  file?: Express.Multer.File,
) {
  const photo = file
    ? await uploadMedia(deps, null, {
        body: file.buffer,
        altText: `Import reference from ${input.fullName}`,
        folder: 'imports',
      })
    : null;
  try {
    return await createImportRequest(deps.prisma, input, photo?.id ?? null);
  } catch (err) {
    if (photo) {
      const removed = await deps.prisma.media
        .deleteMany({ where: { id: photo.id, importRequests: { none: {} } } })
        .catch(() => ({ count: 0 }));
      if (removed.count)
        await Promise.allSettled(
          MEDIA_WIDTHS.map((width) => deps.storage.delete(`${photo.path}-${width}.webp`)),
        );
    }
    throw err;
  }
}

export async function adminListImportRequests(
  deps: Pick<Deps, 'prisma' | 'publicMediaUrl'>,
  query: { status: ImportRequestStatus | 'ALL'; q?: string; page: number; pageSize: number },
) {
  const [rows, total] = await listImportRequests(deps.prisma, query);
  return {
    items: rows.map(({ photo, orderQuantity, estimatedWeightKg, ...request }) => ({
      ...request,
      orderQuantity: orderQuantity.toString(),
      estimatedWeightKg: estimatedWeightKg?.toString() ?? null,
      photo: photo
        ? { url: mediaUrl(deps.publicMediaUrl, photo.path, 500), altText: photo.altText }
        : null,
    })),
    total,
  };
}

export async function updateImportRequestStatus(
  prisma: Db,
  actor: Actor,
  id: string,
  status: ImportRequestStatus,
) {
  const before = await prisma.importRequest.findUnique({
    where: { id },
    select: { id: true, status: true },
  });
  if (!before) throw notFound('Import request');
  if (before.status === status) return before;
  return prisma.$transaction(async (tx) => {
    const updated = await tx.importRequest.update({
      where: { id },
      data: { status },
      select: { id: true, status: true },
    });
    await recordAudit(tx, actor, {
      action: 'import_request.status_update',
      entityType: 'import_request',
      entityId: id,
      before,
      after: { status },
    });
    return updated;
  });
}
