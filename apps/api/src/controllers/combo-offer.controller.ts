import { comboOfferSchema, idParamSchema } from '@shop/shared';
import type { Request, RequestHandler } from 'express';
import type { Deps } from '../deps';
import { actorFrom } from '../services/audit.service';
import * as combos from '../services/combo-offer.service';

export function comboOfferController(deps: Deps) {
  const id = (req: Request) => idParamSchema.parse(req.params).id;
  const h = (fn: RequestHandler) => fn;
  const comboDeps = { prisma: deps.prisma, publicMediaUrl: deps.publicMediaUrl };
  return {
    options: h(async (_req, res) =>
      res.json({ data: await combos.listActiveVariants(deps.prisma) }),
    ),
    list: h(async (_req, res) => res.json({ data: await combos.listAdmin(comboDeps) })),
    listPublic: h(async (_req, res) => res.json({ data: await combos.listPublic(comboDeps) })),
    get: h(async (req, res) => res.json({ data: await combos.getAdmin(comboDeps, id(req)) })),
    create: h(async (req, res) =>
      res.status(201).json({
        data: await combos.create(
          comboDeps,
          actorFrom(req, deps.env),
          comboOfferSchema.parse(req.body),
        ),
      }),
    ),
    update: h(async (req, res) =>
      res.json({
        data: await combos.update(
          comboDeps,
          actorFrom(req, deps.env),
          id(req),
          comboOfferSchema.parse(req.body),
        ),
      }),
    ),
    remove: h(async (req, res) => {
      await combos.remove(deps.prisma, actorFrom(req, deps.env), id(req));
      res.status(204).end();
    }),
  };
}
