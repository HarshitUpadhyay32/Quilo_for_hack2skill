import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { GatewayContext } from './types.js';

export function applyRequestId(
  req: VercelRequest,
  res: VercelResponse,
  ctx: GatewayContext
): void {
  const incoming = req.headers['x-request-id'];
  const raw = Array.isArray(incoming) ? incoming[0] : incoming;
  const safeId =
    raw && /^[a-zA-Z0-9_-]{8,64}$/.test(raw) ? raw : crypto.randomUUID();
  ctx.requestId = safeId;
  res.setHeader('X-Request-Id', safeId);
}
