import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getEnv } from '../config/env.js';
import { nowMs } from '../utils/time.js';
import { enforceBodyAndContentType } from './bodyLimit.js';
import { handleGatewayError } from './errorHandler.js';
import { enforceMethod } from './methodGuard.js';
import { checkOrigin } from './originCheck.js';
import { enforceRateLimit } from './rateLimit.js';
import { applyRequestId } from './requestId.js';
import { applySecurityHeaders } from './securityHeaders.js';
import type { GatewayContext } from './types.js';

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
