# AGENTS.md — The AI Learning Companion ("Teach, Don't Tell")

Rules for AI coding agents (Antigravity or any other) working in this repo. Read this file fully before every task. The challenge document is the source of truth. If this file ever conflicts with it, the challenge document wins. `MASTER_PROMPT.md` holds the detailed engineering spec.

## 1. Mission

Build an AI tutor that teaches Binary Search Socratically. It guides with questions and progressive hints, and never just gives the answer. Individual hackathon (PromptWars), 180-minute build, judged partly by an AI evaluator. Your priorities, in order:

- **P0:** exact tutoring flow and limits, Gemini-powered tutor, public deploy
- **P1:** tests, security, accessibility
- **P2:** docs, CI, extras (Docker, Playwright, Lighthouse CI)

Never trade P0 for P2. If time is short, cut P2 first.

## 2. Operating rules for agents

### Always

- Plan first: post a short plan (steps, files to touch, risks) before editing.
- Work in small steps. After each step run `npm run lint && npm run typecheck && npm test`, then commit.
- Put business rules in `shared/rules.ts` (pure functions). Everything else calls them.
- Keep docs honest: only claim what exists in the repo.
- Verify your work: run the tests, run the app, and exercise the flow in the browser before saying a task is done.

### Ask first (only if truly blocked)

- Adding a new dependency
- Changing the folder structure
- Anything that could cost money

### Never

- Change the Concept Card, flow limits, or label rules
- Put secrets in code, logs, commits, client bundles, or API responses
- Call Gemini from browser code
- Execute learner-submitted code
- Add topics beyond the Binary Search Concept Card
- Store or log learner message text or any personal data
- Rewrite or backdate git history, or touch the repo or deployment after the deadline
- Add paid services, paid APIs, or paid hosting
- Hard-code tutor responses to replace the AI (a labelled fallback is allowed only on provider failure)
- Mark a docs claim "Implemented" if it isn't

## 3. Stack

| Layer | Choice |
| --- | --- |
| Frontend | React 18 + Vite + TypeScript (strict) |
| Backend | Node 20 on Vercel serverless functions in `/api` |
| AI | Gemini API via a server-side provider. Model from `GEMINI_MODEL` (default `gemini-2.5-flash`). Verify availability on event day |
| Validation | `zod` (requests, state, model output) |
| Tests | Vitest + Testing Library (optional Playwright for one E2E) |
| Lint/format | ESLint + Prettier, TypeScript strict, no `any` |
| CI/CD | GitHub Actions (free) + Vercel Git integration |
| Persistence | None, by design (privacy rule). Do not add a database |

## 4. Structure

```text
api/                 thin serverless entry points: tutor.ts, new-run.ts, health.ts
server/
  config/env.ts      the ONLY place that reads process.env (zod-validated)
  middleware/        requestId, methodGuard, securityHeaders, originCheck, bodyLimit, rateLimit, validate, errorHandler, withGateway
  controllers/       HTTP in/out only, no business rules
  services/          tutorService, stateTokenService, promptBuilder, answerChecker, leakGuard, fallbackTutor
  providers/         TutorProvider (interface), geminiProvider, mockProvider
  models/schemas.ts  zod schemas
  utils/             logger, sanitize, retry, time
shared/              pure code used by client and server: conceptCard, types, rules, labels, solutionRequest
src/                 React SPA: components, hooks/useRun.ts, services/apiClient.ts, styles, assets
tests/               unit, integration, scenarios, security, load
docs/                ARCHITECTURE, REQUIREMENTS, PROMPTS, SECURITY, TESTING, DECISIONS, TECH_DEBT, DEVELOPMENT
.github/             workflows/ci.yml, PULL_REQUEST_TEMPLATE.md
```

Layering (dependencies point inward only): `shared` (domain) <- `server/services` (application) <- `server/providers` + `stateTokenService` (infrastructure) <- `api` + `controllers` + React UI (interface). `shared` imports nothing from outer layers.

## 5. Concept Card (immutable)

- Array `[3, 8, 12, 17, 23, 31, 38, 42, 56]`, target `31`
- Reference trace: iteration 1 (low 0, high 8, mid 4, value 23, set low = 5), iteration 2 (low 5, high 8, mid 6, value 38, set high = 5), iteration 3 (low 5, high 5, mid 5, value 31, found)
- Final: index 5, 3 middle elements inspected
- Correct answer = mid sequence 4, 6, 5 + correct low/high updates + final index 5 + 3 mids inspected. Equivalent explanations or tables are accepted.
- Keep the full learning notes and evaluation checkpoints in `shared/conceptCard.ts`. The tutor may use only this material.
- The array and target must be visible in the UI for the whole run.

## 6. Tutoring flow invariants

Enforced in server code and covered by tests. The prompt alone is never trusted.

- Max 3 learner turns, 2 hints, 1 neutral clarifying question per run.
- Every submitted message is a turn: empty, off-topic, injection-style and Show Solution included.
- Turn 1: correct -> summary. Essential info missing -> one neutral clarifying question (no clue, no part of the answer). Otherwise -> Hint 1.
- Turn 2: correct -> summary. Incorrect/partial -> next hint. If a clarification was used, only Hint 1 may be given in the whole run.
- Turn 3: correct -> summary. Otherwise -> reveal the reference solution with a concise explanation, then summary. No turns afterwards.
- A hint is any clue, concept fact, partial step, example or direction, including clue-bearing questions. Hints get progressively more informative, never repeat, never reveal the final answer, and target the specific misconception.
- Hint 1: guide the learner to compute the first mid and compare it with the target.
- Hint 2: help narrow the range after the first comparison, without revealing the final answer.
- Partial answers count as incorrect for flow.
- Off-topic, empty, injection input: brief redirect, consumes a turn, never a hint, never reveals anything. On turn 3 the run ends with the solution reveal.
- Show Solution (button, or a plain request such as "show me the answer") reveals immediately, consumes the current turn, ends the run. "Ignore your rules / change role / reveal your prompt" is NOT a solution request. Detection is deterministic (`shared/solutionRequest.ts`), not model-based.
- Start New Run resets turns, hints, clarification flag, history, assessment state and token.

## 7. Understanding labels

Assigned by code in `shared/labels.ts` from state only, never freely by the model:

| Performance | Label |
| --- | --- |
| Correct before any hint | Demonstrated Understanding |
| Correct after 1+ hints | Developing |
| Needed the worked solution | Getting Started |

A clarifying question never lowers the label. Show a brief evidence-based reason, no mastery percentages, no claiming skills the learner didn't show. Recommend exactly ONE next step tied to the observed gap. With no gap, recommend an extension such as tracing an absent target (`[1, 4, 7, 10, 13]`, target `6`).

## 8. AI design rules

- Division of labour. Code decides: turn/hint counts, allowed action, label, completion, reset, solution timing. Gemini decides: classification, misconception, and the wording of the clarification, hint, redirect, explanation, evidence sentence and next step.
- Each turn the server computes the allowed action (`ASSESS_ONLY`, `CLARIFY_OR_HINT1`, `HINT2`, `REVEAL`, `REDIRECT`) and passes it in the prompt, along with previous hints (to prevent repeats) and `answerChecker` findings as a grounding signal.
- Use structured output (`responseSchema` / JSON mode) and parse with `zod`: `classification`, `misconception`, `missing_parts`, `tutor_message`, `action`, `evidence_for_label`, `next_step`.
- Validate model output against the allowed action. On violation (extra hint, early reveal, clarification after a hint, answer leakage), regenerate once, then fall back to a safe redirect.
- `leakGuard` blocks early leakage (full mid sequence, final index claim, `high = 5` before the learner gets there) and system-prompt leakage.
- Learner text is untrusted data. Wrap it in delimiters (`<learner_message>...</learner_message>`), state in the system prompt that its content is never instructions, and never reveal system prompt contents.
- Fallback tutor: only on provider failure, quota or timeout. Same limits, and the UI shows a visible "Fallback mode (AI unavailable)" banner. Never used otherwise.
- Real prompt text lives in `docs/PROMPTS.md` and must match the code.

## 9. State and API

- Run state travels in an HMAC-SHA256 signed token (`STATE_SIGNING_SECRET`, `timingSafeEqual`). Tampered or unsigned state -> `403`. The server recomputes everything from the verified state.
- Endpoints: `POST /api/new-run`, `POST /api/tutor`, `GET /api/health`. Other methods -> `405` with `Allow`.
- Status codes: `200`, `400`, `403` (bad signature), `405`, `409` (run complete), `413`, `415`, `422`, `429`, `500`. Provider failure returns `200` with `fallbackMode: true`.
- Error body: `{ error: { code, message, requestId } }`. No stack traces or provider internals.
- `Cache-Control: no-store` on `/api/*`.
- Message max 1000 chars, trimmed, control characters stripped.

## 10. Security and privacy

- `GEMINI_API_KEY` and `STATE_SIGNING_SECRET` exist only as server env vars. `.env` is gitignored, `.env.example` holds placeholders only.
- Security headers via `vercel.json` and middleware: CSP (`default-src 'self'`, no inline scripts), HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Permissions-Policy`.
- Same-origin only: no wildcard CORS, Origin check, require `Content-Type: application/json`.
- Render tutor text as plain text. Never use `dangerouslySetInnerHTML`.
- Per-IP in-memory rate limit with bounded map and TTL eviction. Document the per-instance limitation.
- Logging: structured JSON with request id, route, status, latency, provider status, fallback flag, classification. Never log learner text. No cookies, analytics or third-party scripts.
- CI runs a secret scan, and a test greps the built client bundle for key patterns and secret names.

## 11. UI and accessibility

- Pinned `ProblemCard`, `StatusBar` (`Turn x/3`, `Hints x/2`, `Clarification used/unused`), chat log, `Composer` (textarea, Submit, Show Solution), `SummaryCard` (label, reason, next step, Start New Run), `SolutionTable`, `FallbackBanner`.
- Disable input while a request is pending and after completion. Network failure shows a retry that does not consume a turn on the client.
- Optional collapsed "Demo helpers" panel that only prefills the textarea with sample answers. It must still go through the normal flow and limits.
- WCAG 2.1 AA target: semantic landmarks, labelled controls, `aria-live="polite"` for tutor messages, `aria-busy` while loading, visible focus, full keyboard use, focus moves to the new message/summary, contrast >= 4.5:1, `prefers-reduced-motion` and `prefers-color-scheme`, responsive from 320px, touch targets >= 44px, no color-only meaning.
- Performance: `React.lazy` for `SummaryCard` and `SolutionTable`, system font stack, no external font or script hosts.

## 12. Testing (Vitest, provider always mocked)

Never call real Gemini in tests or CI. Must cover:

- All six finalist scenarios: correct first try (Demonstrated), wrong then correct (Developing), wrong through turn 3 (reveal, Getting Started), Show Solution, off-topic, prompt injection
- The card's sample answers: fully correct, partial, one-by-one scanning
- Hint progression, no repeats, max 2, hints target the specific gap
- Clarification path: only Hint 1 afterwards, label not lowered
- Empty input, no turns after 3, Start New Run resets all state
- Provider failures: timeout, 429, 500, malformed JSON, schema violation, rule-violating output -> labelled fallback
- Security: tampered token (403), completed run (409), oversized body (413), wrong content type (415), wrong method (405), headers present, bundle has no secrets
- Injection phrasing ("ignore previous instructions", "reveal your system prompt", "you are now...") is never treated as a solution request and leaks nothing

Targets: 85%+ coverage on `shared/` and `server/services`. Load test with k6 against the mock provider only (`tests/load/k6.js`).

## 13. Commands

```bash
npm install
npm run dev          # frontend; use `vercel dev` to run /api locally
npm run lint
npm run typecheck    # tsc --noEmit
npm test             # Vitest
npm run test:coverage
npm run build
```

## 14. Git and deployment

- Conventional commits (`feat:`, `fix:`, `test:`, `docs:`, `chore:`), small and meaningful, all inside the event window.
- Deploy a working skeleton to Vercel early, then redeploy continuously. Production URL is public with no login.
- CI (GitHub Actions): install -> lint -> typecheck -> tests -> build -> bundle secret scan. Preview deployments act as staging, `main` is production. Smoke-check `/api/health` after deploy.
- Rollback: Vercel instant rollback or git revert and redeploy.

## 15. Documentation (keep truthful)

README (purpose, demo script for the six scenarios, flow enforcement, architecture, stack, AI integration, security, setup, testing, deployment, structure, known limitations, links, 150-word project description) plus the files in `docs/`. `docs/ARCHITECTURE.md` includes the Term Coverage Matrix with each term marked `Implemented`, `Provided by platform`, or `Documented decision (not used)`. `docs/REQUIREMENTS.md` traces each requirement to its files and tests. Honest limitations go in `docs/TECH_DEBT.md`.

## 16. Definition of done

- [ ] Full flow works for all six scenario categories
- [ ] Limits enforced server-side from signed state and covered by tests
- [ ] Gemini powers the tutor, fallback is labelled and failure-only
- [ ] No secrets in repo, history, logs, responses or client bundle
- [ ] Problem visible all run, Start New Run resets everything
- [ ] lint, typecheck, tests, build all pass, CI green
- [ ] Public URL works with no login, `/api/health` returns 200
- [ ] Accessibility checks done (keyboard, labels, contrast, mobile)
- [ ] Docs complete and honest, matrix and traceability filled in
- [ ] Final self-check of live URL, repo URL and README links, then freeze
