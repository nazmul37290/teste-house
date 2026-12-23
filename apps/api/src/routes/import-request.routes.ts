import { MEDIA_MAX_BYTES } from '@shop/shared';
import { Router, type RequestHandler } from 'express';
import type { Deps } from '../deps';
import { clientIp } from '../lib/client-ip';
import { enforceRateLimit } from '../lib/rate-limit';
import { requireCsrfHeader } from '../middleware/require-csrf-header';
import { singleUpload } from '../middleware/upload';
import { importRequestController } from '../controllers/import-request.controller';

export function importRequestRouter(deps: Deps): Router {
  const router = Router();
  const controller = importRequestController(deps);
  const rateLimit: RequestHandler = async (req, _res, next) => {
    // Keep this tolerant of households and local development, where multiple people share one IP.
    // Version the key to discard the old five-per-hour counter that could block a fresh rollout.
    await enforceRateLimit(
      deps.redis,
      `import-request-submit-v2:${clientIp(req, deps.env)}`,
      20,
      3600,
    );
    next();
  };
  router.post(
    '/import-requests',
    requireCsrfHeader,
    rateLimit,
    singleUpload('photo', MEDIA_MAX_BYTES, 20),
    controller.create,
  );
  return router;
}
