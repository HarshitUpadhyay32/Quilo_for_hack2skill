import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { GatewayContext } from '../middleware/types.js';
import { validateJsonBody } from '../middleware/validate.js';
import { newRunRequestSchema } from '../models/schemas.js';
import { signStateToken } from '../services/stateTokenService.js';
import { logger } from '../utils/logger.js';
import { elapsedMs } from '../utils/time.js';
import { createInitialRunState, toPublicRunState } from '../../shared/rules.js';

export function handleNewRun(
  req: VercelRequest,
  res: VercelResponse,
  ctx: GatewayContext
): void {
  const body = validateJsonBody(req, newRunRequestSchema);

  const initialState = createInitialRunState(
    crypto.randomUUID(),
    body?.caseId ?? 'primary-31'
  );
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
