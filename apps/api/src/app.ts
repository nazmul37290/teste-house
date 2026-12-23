import { toNodeHandler } from 'better-auth/node';
import path from 'node:path';
import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import { ADMIN_AUTH_BASE_PATH } from './auth/admin-auth';
import { CUSTOMER_AUTH_BASE_PATH } from './auth/customer-auth';
import type { Deps } from './deps';
import { errorHandler, notFoundHandler } from './middleware/error-handler';
import { Sentry } from './lib/sentry';
import { adminAuthRouter } from './routes/admin-auth.routes';
import { adminRouter } from './routes/admin.routes';
import { customerAuthRouter } from './routes/customer-auth.routes';
import { healthRouter } from './routes/health';
import { publicSettingsRouter } from './routes/settings.routes';
import { accountRouter } from './routes/account.routes';
import { cartRouter } from './routes/cart.routes';
import { orderRouter } from './routes/order.routes';
import { paymentRouter } from './routes/payment.routes';
import { storefrontRouter } from './routes/storefront.routes';
import { importRequestRouter } from './routes/import-request.routes';

export function createApp(deps: Deps): Express {
  const { env } = deps;
  const app = express();

  // Behind Cloudflare and Traefik: trust the proxy chain so req.ip is the real client IP.
  app.set('trust proxy', true);
  app.disable('x-powered-by');

  app.use(
    pinoHttp({
      level: env.NODE_ENV === 'test' ? 'silent' : 'info',
      // One short line per request: method, path, status, time. Headers (cookies, user agent, every
      // response header) are not logged at all, and neither are images and health checks, which
      // otherwise fill the terminal and the Dokploy log with a line per product photo.
      autoLogging: { ignore: (req) => /^\/(media|health)(\/|$)/.test(req.url ?? '') },
      serializers: {
        req: (req: { id: unknown; method: string; url: string }) => ({
          id: req.id,
          method: req.method,
          url: req.url,
        }),
        res: (res: { statusCode: number }) => ({ statusCode: res.statusCode }),
      },
    }),
  );
  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGINS, credentials: true }));

  app.use(healthRouter(deps));

  // Uploaded images: random names, immutable. cross-origin CORP so the web origin can show them
  // (helmet's default same-origin would block <img> from the API host).
  app.use(
    '/media',
    (_req, res, next) => {
      res.set('Cross-Origin-Resource-Policy', 'cross-origin');
      next();
    },
    express.static(path.resolve(env.UPLOAD_DIR), {
      immutable: true,
      maxAge: '1y',
      index: false,
      dotfiles: 'deny',
    }),
  );

  // docs/auth.md section 7: our own auth routes first (route-level JSON parser), then the Better Auth
  // catch-alls, and only then the global JSON parser, which would otherwise consume their bodies.
  app.use(CUSTOMER_AUTH_BASE_PATH, customerAuthRouter(deps));
  app.use(ADMIN_AUTH_BASE_PATH, adminAuthRouter(deps));
  app.all(`${CUSTOMER_AUTH_BASE_PATH}/*splat`, toNodeHandler(deps.customerAuth));
  app.all(`${ADMIN_AUTH_BASE_PATH}/*splat`, toNodeHandler(deps.adminAuth));
  app.use(express.json({ limit: '1mb' }));

  app.use('/api/v1', publicSettingsRouter(deps));
  app.use('/api/v1', storefrontRouter(deps));
  app.use('/api/v1', importRequestRouter(deps));
  app.use('/api/v1', cartRouter(deps));
  app.use('/api/v1', orderRouter(deps));
  app.use('/api/v1', paymentRouter(deps));
  app.use('/api/v1', accountRouter(deps));
  app.use('/api/v1/admin', adminRouter(deps));

  app.use(notFoundHandler);
  // Reports unexpected (5xx) errors to Sentry when it is configured; 4xx AppErrors are not sent.
  if (env.SENTRY_DSN) Sentry.setupExpressErrorHandler(app);
  app.use(errorHandler);
  return app;
}
