import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getEnv } from '@server/config/env';
import { nowMs } from '@server/utils/time';
import { enforceBodyAndContentType } from './bodyLimit';
import { handleGatewayError } from './errorHandler';
import { enforceMethod } from './methodGuard';
import { checkOrigin } from './originCheck';
import { enforceRateLimit } from './rateLimit';
import { applyRequestId } from './requestId';
import { applySecurityHeaders } from './securityHeaders';
import type { GatewayContext } from './types';

export interface GatewayOptions {
  route: string;
  allowedMethods: readonly string[];
  requireJsonBody?: boolean;
  rateLimit?: boolean;
}

export type GatewayHandler = (
  req: VercelRequest,
  res: VercelResponse,
  ctx: GatewayContext
) => Promise<void> | void;

export function withGateway(options: GatewayOptions, handler: GatewayHandler) {
  return async (req: VercelRequest, res: VercelResponse): Promise<void> => {
    const ctx: GatewayContext = {
      requestId: '',
      route: options.route,
      startMs: nowMs(),
      env: getEnv(),
    };

    try {
      applyRequestId(req, res, ctx);
      applySecurityHeaders(res);
      enforceMethod(req, res, options.allowedMethods);
      checkOrigin(req, ctx);
      enforceBodyAndContentType(req, options.requireJsonBody ?? false);
      if (options.rateLimit !== false) {
        enforceRateLimit(req);
      }
      await handler(req, res, ctx);
    } catch (error) {
      handleGatewayError(error, res, ctx);
    }
  };
}
