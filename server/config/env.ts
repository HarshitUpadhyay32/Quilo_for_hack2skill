import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().min(1).default('gemini-3.5-flash-lite'),
  STATE_SIGNING_SECRET: z.string().optional(),
  TUTOR_PROVIDER: z.enum(['gemini', 'mock']).default('gemini'),
  ALLOWED_ORIGINS: z.string().default('http://localhost:5173,http://localhost:3000'),
  GEMINI_TIMEOUT_MS: z.coerce.number().int().positive().default(12000),
  VERCEL_URL: z.string().optional(),
});

export interface ServerEnv {
  NODE_ENV: 'development' | 'test' | 'production';
  GEMINI_API_KEY: string | undefined;
  GEMINI_MODEL: string;
  STATE_SIGNING_SECRET: string;
  TUTOR_PROVIDER: 'gemini' | 'mock';
  ALLOWED_ORIGINS: string[];
  GEMINI_TIMEOUT_MS: number;
}

const DEV_FALLBACK_SECRET = 'dev-only-insecure-secret-change-in-prod-32chars';

export function getEnv(): ServerEnv {
  const parsed = envSchema.parse(process.env);

  const secret =
    parsed.STATE_SIGNING_SECRET && parsed.STATE_SIGNING_SECRET.length >= 16
      ? parsed.STATE_SIGNING_SECRET
      : parsed.NODE_ENV === 'production'
        ? (() => {
            throw new Error('STATE_SIGNING_SECRET must be at least 16 characters in production');
          })()
        : DEV_FALLBACK_SECRET;

  const origins = parsed.ALLOWED_ORIGINS.split(',')
    .map((o) => o.trim())
    .filter((o) => o.length > 0);

  if (parsed.VERCEL_URL) {
    origins.push(`https://${parsed.VERCEL_URL}`);
  }

  return {
    NODE_ENV: parsed.NODE_ENV,
    GEMINI_API_KEY: parsed.GEMINI_API_KEY,
    GEMINI_MODEL: parsed.GEMINI_MODEL,
    STATE_SIGNING_SECRET: secret,
    TUTOR_PROVIDER: parsed.TUTOR_PROVIDER,
    ALLOWED_ORIGINS: origins,
    GEMINI_TIMEOUT_MS: parsed.GEMINI_TIMEOUT_MS,
  };
}
