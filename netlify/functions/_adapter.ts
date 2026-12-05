import type { VercelRequest, VercelResponse } from '@vercel/node';

type VercelHandler = (req: VercelRequest, res: VercelResponse) => Promise<void> | void;

export async function runWithNetlifyAdapter(
  request: Request,
  handler: VercelHandler
): Promise<Response> {
  const headersObj: Record<string, string> = {};
  request.headers.forEach((value, key) => {
    headersObj[key.toLowerCase()] = value;
  });
  if (!headersObj['host']) {
    try {
      headersObj['host'] = new URL(request.url).host;
    } catch {
      // ignore invalid URL
    }
  }

  let rawBody: string | undefined;
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    rawBody = await request.text();
  }

  const forwardedFor =
    headersObj['x-nf-client-connection-ip'] ?? headersObj['x-forwarded-for'] ?? 'unknown';

  const mockReq = {
    method: request.method,
    headers: {
      ...headersObj,
      'x-forwarded-for': forwardedFor,
    },
    body: rawBody,
    socket: { remoteAddress: forwardedFor },
  } as unknown as VercelRequest;

  let statusCode = 200;
  const responseHeaders = new Headers();
  let responseBody = '';

  const mockRes = {
    setHeader(name: string, value: string) {
      responseHeaders.set(name, value);
      return this;
    },
    status(code: number) {
      statusCode = code;
      return this;
    },
    json(payload: unknown) {
      responseHeaders.set('Content-Type', 'application/json; charset=utf-8');
      responseBody = JSON.stringify(payload);
      return this;
    },
  } as unknown as VercelResponse;

  await handler(mockReq, mockRes);

  return new Response(responseBody, {
    status: statusCode,
    headers: responseHeaders,
  });
}
