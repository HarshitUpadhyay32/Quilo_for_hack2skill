import type { VercelRequest } from '@vercel/node';
import { HttpError } from './types.js';

interface RateBucket {
  count: number;
  resetAt: number;
}

const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 30;
const MAX_MAP_ENTRIES = 1000;

const buckets = new Map<string, RateBucket>();

function evictExpired(now: number): void {
  for (const [key, bucket] of buckets.entries()) {
    if (bucket.resetAt <= now) {
      buckets.delete(key);
    }
  }
  while (buckets.size >= MAX_MAP_ENTRIES) {
    const oldestKey = buckets.keys().next().value;
    if (oldestKey === undefined) break;
    buckets.delete(oldestKey);
  }
}

export function extractClientIp(req: VercelRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  if (raw) {
    const first = raw.split(',')[0]?.trim();
    if (first) return first;
  }
  return req.socket?.remoteAddress ?? 'unknown';
}

export function enforceRateLimit(req: VercelRequest): void {
  const ip = extractClientIp(req);
  const now = Date.now();
  const existing = buckets.get(ip);

  if (!existing || existing.resetAt <= now) {
    if (buckets.size >= MAX_MAP_ENTRIES) {
      evictExpired(now);
    }
    buckets.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return;
  }

  if (existing.count >= MAX_REQUESTS_PER_WINDOW) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    throw new HttpError(
      429,
      'RATE_LIMIT_EXCEEDED',
      'Too many requests. Please wait a moment and try again.',
      { 'Retry-After': String(retryAfterSec) }
    );
  }

  existing.count += 1;
}

export function resetRateLimiterForTests(): void {
  buckets.clear();
}
