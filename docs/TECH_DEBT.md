# Technical Debt & Known Limitations

- **Per-instance in-memory rate limiting:** `server/middleware/rateLimit.ts` uses a bounded in-memory `Map` with TTL eviction. Across multiple serverless instances, rate limits are enforced per instance rather than globally.
- **Heuristic `answerChecker`:** Regex-based grounding signal may not recognize highly unconventional prose phrasings; `TutorProvider` still evaluates the full response.
