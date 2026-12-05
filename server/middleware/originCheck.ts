import type { VercelRequest } from '@vercel/node';
import { HttpError, type GatewayContext } from './types.js';

export function checkOrigin(req: VercelRequest, ctx: GatewayContext): void {
  const originHeader = req.headers.origin;
  if (!originHeader) {
    return;
  }

  const origin = Array.isArray(originHeader) ? originHeader[0] : originHeader;
  if (!origin) return;

  const hostHeader = req.headers.host;
  const host = Array.isArray(hostHeader) ? hostHeader[0] : hostHeader;
  if (host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) {
        return;
      }
    } catch {
      throw new HttpError(403, 'FORBIDDEN_ORIGIN', 'Invalid Origin header');
    }
  }

  if (ctx.env.ALLOWED_ORIGINS.includes(origin)) {
    return;
  }

  throw new HttpError(403, 'FORBIDDEN_ORIGIN', 'Cross-origin requests are not allowed');
}
