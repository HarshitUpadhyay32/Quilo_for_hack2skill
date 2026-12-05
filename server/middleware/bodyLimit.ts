import type { VercelRequest } from '@vercel/node';
import { HttpError } from './types.js';

const MAX_BODY_BYTES = 16 * 1024; // 16 KB

export function enforceBodyAndContentType(
  req: VercelRequest,
  requireJsonBody: boolean
): void {
  const method = (req.method ?? 'GET').toUpperCase();
  if (method !== 'POST' && method !== 'PUT' && method !== 'PATCH') {
    return;
  }

  const contentLengthHeader = req.headers['content-length'];
  const rawLength = Array.isArray(contentLengthHeader)
    ? contentLengthHeader[0]
    : contentLengthHeader;
  if (rawLength !== undefined) {
    const parsedLength = Number(rawLength);
    if (!Number.isNaN(parsedLength) && parsedLength > MAX_BODY_BYTES) {
      throw new HttpError(413, 'PAYLOAD_TOO_LARGE', 'Request body exceeds 16KB limit');
    }
  }

  if (req.body !== undefined && req.body !== null) {
    const serializedSize =
      typeof req.body === 'string'
        ? Buffer.byteLength(req.body, 'utf8')
        : Buffer.byteLength(JSON.stringify(req.body), 'utf8');
    if (serializedSize > MAX_BODY_BYTES) {
      throw new HttpError(413, 'PAYLOAD_TOO_LARGE', 'Request body exceeds 16KB limit');
    }
  }

  const contentTypeHeader = req.headers['content-type'];
  const contentType = (
    Array.isArray(contentTypeHeader) ? contentTypeHeader[0] : contentTypeHeader
  )?.toLowerCase();

  if (requireJsonBody) {
    if (!contentType || !contentType.includes('application/json')) {
      throw new HttpError(
        415,
        'UNSUPPORTED_MEDIA_TYPE',
        'Content-Type must be application/json'
      );
    }
  } else if (contentType && !contentType.includes('application/json')) {
    throw new HttpError(
      415,
      'UNSUPPORTED_MEDIA_TYPE',
      'Content-Type must be application/json'
    );
  }
}
