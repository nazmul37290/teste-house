import {
  adminImportRequestListSchema,
  createImportRequestSchema,
  idParamSchema,
  updateImportRequestStatusSchema,
} from '@shop/shared';
import type { RequestHandler } from 'express';
import type { Deps } from '../deps';
import { actorFrom } from '../services/audit.service';
import * as importRequests from '../services/import-request.service';

export function importRequestController(deps: Deps) {
  const create: RequestHandler = async (req, res) => {
    const input = createImportRequestSchema.parse(req.body);
    const request = await importRequests.submitImportRequest(deps, input, req.file);
    res.status(201).json({ data: request });
  };

  const list: RequestHandler = async (req, res) => {
    const query = adminImportRequestListSchema.parse(req.query);
    const { items, total } = await importRequests.adminListImportRequests(deps, query);
    res.set('Cache-Control', 'private, no-store');
    res.json({
      data: items,
      meta: { page: query.page, pageSize: query.pageSize, total },
    });
  };

  const updateStatus: RequestHandler = async (req, res) => {
    const { id } = idParamSchema.parse(req.params);
    const { status } = updateImportRequestStatusSchema.parse(req.body);
    res.json({
      data: await importRequests.updateImportRequestStatus(
        deps.prisma,
        actorFrom(req, deps.env),
        id,
        status,
      ),
    });
  };

  return { create, list, updateStatus };
}
