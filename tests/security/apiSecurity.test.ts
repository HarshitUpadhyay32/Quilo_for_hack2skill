import type { VercelRequest, VercelResponse } from '@vercel/node';
import { beforeEach, describe, expect, it } from 'vitest';
import { createInitialRunState } from '@shared/rules';
import { handleHealth } from '@server/controllers/healthController';
import { handleNewRun } from '@server/controllers/newRunController';
import { createTutorController } from '@server/controllers/tutorController';
import { resetRateLimiterForTests } from '@server/middleware/rateLimit';
import { withGateway } from '@server/middleware/withGateway';
import { MockProvider } from '@server/providers/mockProvider';
import { signStateToken } from '@server/services/stateTokenService';

interface MockResponseData {
  statusCode: number;
  headers: Record<string, string>;
  body: unknown;
}

function createMockRes(): { res: VercelResponse; data: MockResponseData } {
  const data: MockResponseData = {
    statusCode: 200,
    headers: {},
    body: null,
  };
  const res = {
    setHeader(name: string, value: string) {
      data.headers[name.toLowerCase()] = value;
      return this;
    },
    status(code: number) {
      data.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      data.body = payload;
      return this;
    },
  } as unknown as VercelResponse;
  return { res, data };
}

function createMockReq(overrides: Partial<VercelRequest>): VercelRequest {
  return {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      host: 'localhost:3000',
    },
    body: {},
    socket: { remoteAddress: '127.0.0.1' },
    ...overrides,
  } as unknown as VercelRequest;
}

describe('Security & API gateway checks', () => {
  const tutorHandler = withGateway(
    {
      route: '/api/tutor',
      allowedMethods: ['POST'],
      requireJsonBody: true,
    },
    createTutorController(new MockProvider())
  );

  const newRunHandler = withGateway(
    {
      route: '/api/new-run',
      allowedMethods: ['POST'],
      requireJsonBody: false,
    },
    handleNewRun
  );

  const healthHandler = withGateway(
    {
      route: '/api/health',
      allowedMethods: ['GET'],
      requireJsonBody: false,
      rateLimit: false,
    },
    handleHealth
  );

  beforeEach(() => {
    resetRateLimiterForTests();
  });

  it('sets security headers and Cache-Control: no-store', async () => {
    const { res, data } = createMockRes();
    await healthHandler(createMockReq({ method: 'GET' }), res);
    expect(data.statusCode).toBe(200);
    expect(data.headers['cache-control']).toBe('no-store');
    expect(data.headers['x-robots-tag']).toBe('noindex, nofollow');
    expect(data.headers['x-content-type-options']).toBe('nosniff');
    expect(data.headers['x-frame-options']).toBe('DENY');
    expect(data.headers['referrer-policy']).toBe('no-referrer');
  });

  it('returns 405 with Allow header on wrong method', async () => {
    const { res, data } = createMockRes();
    await tutorHandler(createMockReq({ method: 'GET' }), res);
    expect(data.statusCode).toBe(405);
    expect(data.headers['allow']).toBe('POST');
  });

  it('returns 415 on non-JSON Content-Type', async () => {
    const { res, data } = createMockRes();
    await tutorHandler(
      createMockReq({
        headers: { 'content-type': 'text/plain', host: 'localhost:3000' },
      }),
      res
    );
    expect(data.statusCode).toBe(415);
  });

  it('returns 413 on oversized body (>16KB)', async () => {
    const { res, data } = createMockRes();
    await tutorHandler(
      createMockReq({
        body: { stateToken: 'abc', message: 'a'.repeat(20_000) },
      }),
      res
    );
    expect(data.statusCode).toBe(413);
  });

  it('returns 403 on tampered state token', async () => {
    const { res: newRes, data: newData } = createMockRes();
    await newRunHandler(createMockReq({ method: 'POST' }), newRes);
    const { stateToken } = newData.body as { stateToken: string };

    const { res, data } = createMockRes();
    await tutorHandler(
      createMockReq({
        body: { stateToken: `${stateToken}tamper`, message: 'mid is 4' },
      }),
      res
    );
    expect(data.statusCode).toBe(403);
  });

  it('returns 409 on completed run', async () => {
    const secret = 'dev-only-insecure-secret-change-in-prod-32chars';
    const completedState = {
      ...createInitialRunState('done-run'),
      turnsUsed: 1,
      completed: true,
      outcome: 'SOLVED' as const,
      label: 'Demonstrated Understanding' as const,
    };
    const token = signStateToken(completedState, secret);

    const { res, data } = createMockRes();
    await tutorHandler(
      createMockReq({
        body: { stateToken: token, message: 'another try' },
      }),
      res
    );
    expect(data.statusCode).toBe(409);
  });
});
