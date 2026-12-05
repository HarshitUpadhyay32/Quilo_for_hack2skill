import type { VercelResponse } from '@vercel/node';
import { InvalidStateTokenError } from '@server/services/stateTokenService';
import { RunCompletedError } from '@server/services/tutorService';
import { logger } from '@server/utils/logger';
import { elapsedMs } from '@server/utils/time';
import { HttpError, type GatewayContext } from './types';

export function handleGatewayError(
  error: unknown,
  res: VercelResponse,
  ctx: GatewayContext
): void {
  let status = 500;
  let code = 'INTERNAL_ERROR';
  let message = 'An unexpected server error occurred';

  if (error instanceof HttpError) {
    status = error.status;
    code = error.code;
    message = error.message;
    if (error.headers) {
      for (const [k, v] of Object.entries(error.headers)) {
        res.setHeader(k, v);
      }
    }
  } else if (error instanceof InvalidStateTokenError) {
    status = 403;
    code = 'INVALID_STATE_TOKEN';
    message = error.message;
  } else if (error instanceof RunCompletedError) {
    status = 409;
    code = 'RUN_COMPLETED';
    message = error.message;
  }

  logger.warn('api_error', {
    requestId: ctx.requestId,
    route: ctx.route,
    status,
    latencyMs: elapsedMs(ctx.startMs),
    errorCode: code,
  });

  res.status(status).json({
    error: {
      code,
      message,
      requestId: ctx.requestId,
    },
  });
}
