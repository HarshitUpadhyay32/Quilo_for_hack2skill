import crypto from 'node:crypto';
import { runStateSchema } from '../models/schemas.js';
import type { RunState } from '../../shared/types.js';

export class InvalidStateTokenError extends Error {
  constructor(message = 'Invalid or tampered state token') {
    super(message);
    this.name = 'InvalidStateTokenError';
  }
}

function toBase64Url(input: Buffer | string): string {
  return Buffer.from(input).toString('base64url');
}

function fromBase64Url(input: string): Buffer {
  return Buffer.from(input, 'base64url');
}

export function signStateToken(state: RunState, secret: string): string {
  const payload = toBase64Url(JSON.stringify(state));
  const signature = crypto.createHmac('sha256', secret).update(payload).digest();
  return `${payload}.${toBase64Url(signature)}`;
}

export function verifyStateToken(token: string, secret: string): RunState {
  const parts = token.split('.');
  if (parts.length !== 2) {
    throw new InvalidStateTokenError('Malformed state token');
  }

  const [payload, providedSigB64] = parts;
  if (!payload || !providedSigB64) {
    throw new InvalidStateTokenError('Missing token segments');
  }

  const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest();
  let providedSig: Buffer;
  try {
    providedSig = fromBase64Url(providedSigB64);
  } catch {
    throw new InvalidStateTokenError('Invalid signature encoding');
  }

  if (providedSig.length !== expectedSig.length) {
    throw new InvalidStateTokenError('Signature length mismatch');
  }

  if (!crypto.timingSafeEqual(providedSig, expectedSig)) {
    throw new InvalidStateTokenError('Signature verification failed');
  }

  try {
    const rawJson = fromBase64Url(payload).toString('utf8');
    const parsed: unknown = JSON.parse(rawJson);
    return runStateSchema.parse(parsed);
  } catch {
    throw new InvalidStateTokenError('Invalid state payload');
  }
}
