import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { GatewayContext } from '@server/middleware/types';
import { logger } from '@server/utils/logger';
import { elapsedMs } from '@server/utils/time';

export function handleHealth(
  _req: VercelRequest,
  res: VercelResponse,
  ctx: GatewayContext
): void {
  logger.info('health_check', {
    requestId: ctx.requestId,
    route: ctx.route,
    status: 200,
    latencyMs: elapsedMs(ctx.startMs),
  });

  res.status(200).json({
    status: 'ok',
    provider: ctx.env.TUTOR_PROVIDER,
    model: ctx.env.GEMINI_MODEL,
    timestamp: new Date().toISOString(),
  });
}
