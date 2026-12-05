import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { GatewayContext } from '@server/middleware/types';
import { validateJsonBody } from '@server/middleware/validate';
import { newRunRequestSchema } from '@server/models/schemas';
import { signStateToken } from '@server/services/stateTokenService';
import { logger } from '@server/utils/logger';
import { elapsedMs } from '@server/utils/time';
import { createInitialRunState, toPublicRunState } from '@shared/rules';

export function handleNewRun(
  req: VercelRequest,
  res: VercelResponse,
  ctx: GatewayContext
): void {
  validateJsonBody(req, newRunRequestSchema);

  const initialState = createInitialRunState(crypto.randomUUID());
  const stateToken = signStateToken(initialState, ctx.env.STATE_SIGNING_SECRET);

  logger.info('new_run', {
    requestId: ctx.requestId,
    route: ctx.route,
    status: 200,
    latencyMs: elapsedMs(ctx.startMs),
  });

  res.status(200).json({
    stateToken,
    state: toPublicRunState(initialState),
  });
}
