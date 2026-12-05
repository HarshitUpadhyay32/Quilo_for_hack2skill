# Requirements Traceability Matrix

| Requirement | Implementation | Tests |
| --- | --- | --- |
| Immutable Binary Search Concept Card | `shared/conceptCard.ts`, `src/components/ProblemCard.tsx` | `tests/unit/services.test.ts`, `tests/integration/ui.test.tsx` |
| Max 3 turns, 2 hints, 1 clarification | `shared/rules.ts`, `server/services/tutorService.ts` | `tests/unit/rules.test.ts`, `tests/scenarios/flows.test.ts` |
| Clarification limits Hint 2 & preserves label | `shared/rules.ts`, `shared/labels.ts` | `tests/unit/rules.test.ts` |
| Deterministic Show Solution (excludes injection) | `shared/solutionRequest.ts` | `tests/unit/rules.test.ts`, `tests/scenarios/flows.test.ts` |
| Understanding labels assigned in code | `shared/labels.ts` | `tests/unit/rules.test.ts`, `tests/scenarios/flows.test.ts` |
| `leakGuard` + 1x regeneration | `server/services/leakGuard.ts`, `tutorService.ts` | `tests/unit/services.test.ts`, `tests/scenarios/flows.test.ts` |
| Labelled fallback on provider failure | `server/services/fallbackTutor.ts`, `FallbackBanner.tsx` | `tests/scenarios/flows.test.ts` |
| Signed state token (`403` on tamper, `409` on complete) | `server/services/stateTokenService.ts`, `errorHandler.ts` | `tests/unit/services.test.ts`, `tests/security/apiSecurity.test.ts` |
| Gateway validation (`405`, `413`, `415`, headers) | `server/middleware/*`, `vercel.json` | `tests/security/apiSecurity.test.ts` |
| No secrets in client bundle | `vite.config.ts`, `server/config/env.ts` | `tests/security/bundleSecretScan.test.ts` |
