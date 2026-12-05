export interface LogContext {
  requestId: string;
  route: string;
  status?: number;
  latencyMs?: number;
  providerStatus?: string;
  fallbackMode?: boolean;
  classification?: string;
  errorCode?: string;
}

function writeLog(level: 'info' | 'warn' | 'error', event: string, ctx: LogContext): void {
  const payload = {
    timestamp: new Date().toISOString(),
    level,
    event,
    requestId: ctx.requestId,
    route: ctx.route,
    ...(ctx.status !== undefined ? { status: ctx.status } : {}),
    ...(ctx.latencyMs !== undefined ? { latencyMs: ctx.latencyMs } : {}),
    ...(ctx.providerStatus !== undefined ? { providerStatus: ctx.providerStatus } : {}),
    ...(ctx.fallbackMode !== undefined ? { fallbackMode: ctx.fallbackMode } : {}),
    ...(ctx.classification !== undefined ? { classification: ctx.classification } : {}),
    ...(ctx.errorCode !== undefined ? { errorCode: ctx.errorCode } : {}),
  };
  const line = JSON.stringify(payload);
  if (level === 'error') {
    console.error(line);
  } else if (level === 'warn') {
    console.warn(line);
  } else {
    console.info(line);
  }
}

export const logger = {
  info: (event: string, ctx: LogContext): void => writeLog('info', event, ctx),
  warn: (event: string, ctx: LogContext): void => writeLog('warn', event, ctx),
  error: (event: string, ctx: LogContext): void => writeLog('error', event, ctx),
};
