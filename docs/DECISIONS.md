# Architecture Decisions

1. **Pure `shared/` domain layer:** All flow limits, label rules, and solution request detection live in `shared/` with zero external dependencies so server and tests share one source of truth.
2. **Signed stateless tokens over a database:** Avoids storing learner data while preventing client-side state tampering.
3. **Native `fetch` for Gemini REST API:** Avoids SDK overhead and gives direct control over `responseSchema`, timeouts (`AbortController`), and status codes.
