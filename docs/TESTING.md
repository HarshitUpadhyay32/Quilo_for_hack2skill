# Testing Strategy

All automated tests run against `MockProvider` or injected test doubles—real Gemini is never called in tests or CI.

- `tests/unit/rules.test.ts`: Domain rules, clarification path, label assignment, deterministic solution request vs. injection detection.
- `tests/unit/services.test.ts`: `answerChecker`, `leakGuard`, `stateTokenService`.
- `tests/scenarios/flows.test.ts`: All 6 finalist scenarios, provider failure fallback, 1x regeneration on rule/leak violation.
- `tests/security/apiSecurity.test.ts`: `403`, `405`, `409`, `413`, `415`, and security headers.
- `tests/security/bundleSecretScan.test.ts`: Greps `dist/assets/*.js` for secret names and key patterns.
- `tests/integration/ui.test.tsx`: React Testing Library UI integration.
- `tests/load/k6.js`: k6 load test script targeting `/api/new-run` and `/api/tutor` with `MockProvider`.
