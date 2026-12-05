import type { VercelRequest } from '@vercel/node';
import type { ZodType } from 'zod';
import { HttpError } from './types.js';

export function validateJsonBody<T>(req: VercelRequest, schema: ZodType<T>): T {
  let rawBody: unknown = req.body;

  if (typeof rawBody === 'string') {
    try {
      rawBody = rawBody.trim().length === 0 ? {} : JSON.parse(rawBody);
    } catch {
      throw new HttpError(400, 'INVALID_JSON', 'Malformed JSON request body');
    }
  }

  if (rawBody === undefined || rawBody === null) {
    rawBody = {};
  }

  const result = schema.safeParse(rawBody);
  if (!result.success) {
    throw new HttpError(422, 'VALIDATION_ERROR', 'Invalid request payload');
  }

  return result.data;
}
