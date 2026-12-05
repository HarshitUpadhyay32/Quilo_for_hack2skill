import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { GatewayContext } from '@server/middleware/types';
import { validateJsonBody } from '@server/middleware/validate';
import { tutorRequestSchema } from '@server/models/schemas';
import { GeminiProvider } from '@server/providers/geminiProvider';
import { MockProvider } from '@server/providers/mockProvider';
import type { TutorProvider } from '@server/providers/TutorProvider';
import { processTutorTurn } from '@server/services/tutorService';
import { logger } from '@server/utils/logger';
import { elapsedMs } from '@server/utils/time';

function selectProvider(ctx: GatewayContext): TutorProvider {
  if (ctx.env.TUTOR_PROVIDER === 'mock') {
    return new MockProvider();
  }
  return new GeminiProvider({
    apiKey: ctx.env.GEMINI_API_KEY ?? '',
    model: ctx.env.GEMINI_MODEL,
    timeoutMs: ctx.env.GEMINI_TIMEOUT_MS,
  });
}

export function createTutorController(overrideProvider?: TutorProvider) {
  return async (
    req: VercelRequest,
    res: VercelResponse,
    ctx: GatewayContext
  ): Promise<void> => {
    const body = validateJsonBody(req, tutorRequestSchema);
    const provider = overrideProvider ?? selectProvider(ctx);

    const result = await processTutorTurn({
      stateToken: body.stateToken,
      rawMessage: body.message,
      showSolution: Boolean(body.showSolution),
      signingSecret: ctx.env.STATE_SIGNING_SECRET,
      provider,
    });

    logger.info('tutor_turn', {
      requestId: ctx.requestId,
      route: ctx.route,
      status: 200,
      latencyMs: elapsedMs(ctx.startMs),
      providerStatus: result.providerStatus,
      fallbackMode: result.response.fallbackMode,
      classification: result.classification,
    });

    res.status(200).json(result.response);
  };
}
