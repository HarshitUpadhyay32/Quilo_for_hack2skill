import type { VercelRequest, VercelResponse } from '@vercel/node';
import { HttpError } from './types.js';

export function enforceMethod(
  req: VercelRequest,
  _res: VercelResponse,
  allowedMethods: readonly string[]
): void {
  const method = (req.method ?? 'GET').toUpperCase();
  if (!allowedMethods.includes(method)) {
    throw new HttpError(
      405,
      'METHOD_NOT_ALLOWED',
      `Method ${method} not allowed`,
      { Allow: allowedMethods.join(', ') }
    );
  }
}
