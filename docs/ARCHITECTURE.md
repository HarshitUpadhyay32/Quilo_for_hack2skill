# Architecture & Term Coverage Matrix

## Layering (Inward Dependencies Only)

`shared/` (domain) <- `server/services/` (application) <- `server/providers/` + `stateTokenService` (infrastructure) <- `api/` + `server/controllers/` + `src/` (interface).

`shared/` has zero imports from outer layers.

## Term Coverage Matrix

| Term | Status | Notes |
| --- | --- | --- |
| React 18 + Vite + TypeScript (strict) | Implemented | `src/`, `tsconfig.json`, `vite.config.ts` |
| Vercel serverless functions (`/api`) | Implemented | `api/new-run.ts`, `api/tutor.ts`, `api/health.ts` |
| Gemini API (`gemini-2.5-flash`) | Implemented | `server/providers/geminiProvider.ts` |
| Structured output (`responseSchema`) + Zod | Implemented | `geminiProvider.ts`, `server/models/schemas.ts` |
| HMAC-SHA256 signed state token | Implemented | `server/services/stateTokenService.ts` (`timingSafeEqual`) |
| `leakGuard` + 1x regeneration | Implemented | `server/services/leakGuard.ts`, `tutorService.ts` |
| Labelled fallback mode | Implemented | `server/services/fallbackTutor.ts`, `FallbackBanner.tsx` |
| Security headers (CSP, HSTS, etc.) | Implemented | `vercel.json`, `server/middleware/securityHeaders.ts` |
| Per-IP in-memory rate limiting | Implemented | `server/middleware/rateLimit.ts` |
| Structured JSON logging (no learner text) | Implemented | `server/utils/logger.ts` |
| Vitest + Testing Library + k6 script | Implemented | `tests/` |
| GitHub Actions CI | Implemented | `.github/workflows/ci.yml` |
| HTTPS / TLS termination | Provided by platform | Handled by Vercel edge |
| Database / Persistence | Documented decision (not used) | Omitted by privacy design rule |
| Docker / Playwright / Lighthouse CI | Documented decision (not used) | Cut under P2 prioritization |
