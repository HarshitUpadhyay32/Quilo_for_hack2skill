import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { ServerEnv } from '@server/config/env';

export interface GatewayContext {
  requestId: string;
  route: string;
  startMs: number;
  env: ServerEnv;
}

export class HttpError extends Error {
  readonly status: number;
  readonly code: string;
  readonly headers?: Record<string, string>;

  constructor(
    status: number,
    code: string,
    message: string,
    headers?: Record<string, string>
  ) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
    if (headers) {
      this.headers = headers;
    }
  }
}

export type Middleware = (
  req: VercelRequest,
  res: VercelResponse,
  ctx: GatewayContext
) => void | Promise<void>;
