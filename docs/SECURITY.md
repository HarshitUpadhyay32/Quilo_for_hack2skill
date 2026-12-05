# Security & Privacy

- **Secrets:** `GEMINI_API_KEY` and `STATE_SIGNING_SECRET` are read only in `server/config/env.ts` and never included in client bundles or API responses.
- **State Integrity:** Run state is signed with HMAC-SHA256 and verified using `crypto.timingSafeEqual`.
- **Prompt Injection Defense:** Learner input is sanitized, delimited with `<learner_message>...</learner_message>`, and checked deterministically by `shared/solutionRequest.ts` and `server/services/leakGuard.ts`.
- **HTTP Hardening:** `vercel.json` and `server/middleware/securityHeaders.ts` set CSP (`default-src 'self'`), HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Permissions-Policy`, and `Cache-Control: no-store` on `/api/*`.
- **Privacy:** No database, no cookies, no analytics, and learner message text is never logged.
