import { lazy, Suspense, useEffect, useState, type MouseEvent } from 'react';
import { AmbientGrid3D } from '@src/components/AmbientGrid3D';
import { ChatLog } from '@src/components/ChatLog';
import { Composer } from '@src/components/Composer';
import { DemoHelpers } from '@src/components/DemoHelpers';
import { FallbackBanner } from '@src/components/FallbackBanner';
import { ProblemCard } from '@src/components/ProblemCard';
import { QuiloBot3D } from '@src/components/QuiloBot3D';
import { StatusBar } from '@src/components/StatusBar';
import { useRun } from '@src/hooks/useRun';
import {
  applyRouteSeo,
  resolveRouteFromPathname,
  type PageId,
} from '@src/utils/seo';

const SummaryCard = lazy(() => import('@src/components/SummaryCard'));
const SolutionTable = lazy(() => import('@src/components/SolutionTable'));

function readRouteFromWindow() {
  if (typeof window === 'undefined') {
    return { page: 'tutor' as PageId, isKnownRoute: true };
  }
  return resolveRouteFromPathname(window.location.pathname);
}

export function App() {
  const {
    runState,
    messages,
    isLoading,
    fallbackMode,
    errorMessage,
    canRetry,
    summary,
    solution,
    hasToken,
    sendTurn,
    retryLastTurn,
    startNewRun,
  } = useRun();

  const [draft, setDraft] = useState('');
  const [routeState, setRouteState] = useState(readRouteFromWindow);
  const activePage = routeState.page;

  useEffect(() => {
    const onPopState = () => setRouteState(readRouteFromWindow());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    applyRouteSeo(routeState.page, routeState.isKnownRoute);
  }, [routeState.page, routeState.isKnownRoute]);

  const navigateTo = (page: PageId) => {
    setRouteState({ page, isKnownRoute: true });
    const targetPath = page === 'tutor' ? '/' : `/${page}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
  };

  const handleNavClick = (event: MouseEvent<HTMLAnchorElement>, page: PageId) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    navigateTo(page);
  };

  const inputDisabled = isLoading || runState.completed || !hasToken;

  const handleStartNewRun = () => {
    setDraft('');
    void startNewRun(runState.caseId);
    navigateTo('tutor');
  };

  const handleSelectCase = (nextCaseId: typeof runState.caseId) => {
    setDraft('');
    void startNewRun(nextCaseId);
    navigateTo('tutor');
  };

  const handlePrefillAndOpenTutor = (text: string) => {
    setDraft(text);
    navigateTo('tutor');
  };

  const lastTutorMessage = [...messages].reverse().find((m) => m.role === 'tutor');
  const turnProgressPct = Math.round((runState.turnsUsed / runState.maxTurns) * 100);

  return (
    <div className="studio-root">
      <AmbientGrid3D />

      <div className="bento-frame">
        <div className="bento-main-col">
          <div className="workspace-card">
            <header className="app-header">
              <div className="brand-lockup">
                <h1 className="brand-heading">
                  <img
                    src="/quilo-logo.png"
                    alt="QUILO — Teach, Don't Tell"
                    width={120}
                    height={80}
                    className="brand-logo"
                  />
                  <span className="sr-only"> — Socratic Binary Search AI Tutor</span>
                </h1>
                <p className="app-subtitle">Your AI Companion &amp; Tutor — Binary Search</p>
              </div>

              <div className="header-controls">
                <nav className="page-tabs" aria-label="Primary pages">
                  <a
                    href="/"
                    className={`page-tab ${activePage === 'tutor' ? 'page-tab-active' : ''}`}
                    aria-current={activePage === 'tutor' ? 'page' : undefined}
                    onClick={(event) => handleNavClick(event, 'tutor')}
                  >
                    Tutor
                  </a>
                  <a
                    href="/guide"
                    className={`page-tab ${activePage === 'guide' ? 'page-tab-active' : ''}`}
                    aria-current={activePage === 'guide' ? 'page' : undefined}
                    onClick={(event) => handleNavClick(event, 'guide')}
                  >
                    Concept Guide
                  </a>
                  <a
                    href="/how-it-works"
                    className={`page-tab ${
                      activePage === 'how-it-works' ? 'page-tab-active' : ''
                    }`}
                    aria-current={activePage === 'how-it-works' ? 'page' : undefined}
                    onClick={(event) => handleNavClick(event, 'how-it-works')}
                  >
                    How It Works
                  </a>
                </nav>

                <StatusBar state={runState} />

                <button
                  type="button"
                  className="btn btn-accent"
                  onClick={handleStartNewRun}
                  disabled={isLoading}
                >
                  Start New Run
                </button>
              </div>
            </header>

            {activePage === 'tutor' && (
              <main style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <ProblemCard
                  caseId={runState.caseId}
                  onSelectCase={handleSelectCase}
                  disabled={isLoading}
                />
                <FallbackBanner visible={fallbackMode} />

                {errorMessage && (
                  <div className="banner banner-error" role="alert">
                    <span>{errorMessage}</span>
                    {canRetry && (
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => void retryLastTurn()}
                        disabled={isLoading}
                      >
                        Retry
                      </button>
                    )}
                  </div>
                )}

                <ChatLog
                  messages={messages}
                  isLoading={isLoading}
                  isSummaryVisible={summary !== null}
                />

                {summary && (
                  <Suspense fallback={<div className="composer-card">Loading summary…</div>}>
                    <SummaryCard
                      summary={summary}
                      onStartNewRun={handleStartNewRun}
                      isLoading={isLoading}
                    />
                  </Suspense>
                )}

                {solution && (
                  <Suspense fallback={<div className="composer-card">Loading solution table…</div>}>
                    <SolutionTable steps={solution} caseId={runState.caseId} />
                  </Suspense>
                )}

                <Composer
                  draft={draft}
                  onDraftChange={setDraft}
                  onSubmit={(msg) => void sendTurn(msg, false)}
                  onShowSolution={() => void sendTurn(draft, true)}
                  disabled={inputDisabled}
                  isLoading={isLoading}
                />
              </main>
            )}

            {activePage === 'guide' && (
              <main className="multi-page-grid" aria-label="Binary Search Concept Guide">
                <section className="pastel-card pastel-coral">
                  <span className="pastel-card-tag">Step Formula</span>
                  <h2 className="pastel-card-title">How Binary Search Works</h2>
                  <ul className="pastel-card-list">
                    <li>Initialize inclusive bounds: low = 0, high = 8.</li>
                    <li>Compute middle index: mid = floor((low + high) / 2).</li>
                    <li>If array[mid] === target (31), the search succeeds.</li>
                    <li>If array[mid] &lt; 31, discard left half: set low = mid + 1.</li>
                    <li>If array[mid] &gt; 31, discard right half: set high = mid - 1.</li>
                    <li>Repeat while low &lt;= high. Time: O(log n), Space: O(1).</li>
                  </ul>
                </section>

                <section className="pastel-card pastel-lavender">
                  <span className="pastel-card-tag">Checkpoints</span>
                  <h2 className="pastel-card-title">What Your Trace Should Include</h2>
                  <ul className="pastel-card-list">
                    <li>Initial values of low and high (0 and 8).</li>
                    <li>Every middle index (mid) and array[mid] checked in order.</li>
                    <li>How low or high updates after each comparison.</li>
                    <li>Final index where target 31 is located.</li>
                    <li>Total number of middle elements inspected.</li>
                  </ul>
                </section>

                <section className="pastel-card pastel-cyan">
                  <span className="pastel-card-tag">Rubric</span>
                  <h2 className="pastel-card-title">Understanding Labels</h2>
                  <ul className="pastel-card-list">
                    <li>
                      <strong>Demonstrated Understanding:</strong> Correct before any hint
                      (clarifying questions do not lower your label).
                    </li>
                    <li>
                      <strong>Developing:</strong> Correct after receiving 1 or 2 progressive hints.
                    </li>
                    <li>
                      <strong>Getting Started:</strong> Required the worked reference solution.
                    </li>
                  </ul>
                </section>

                <section className="pastel-card pastel-mint">
                  <span className="pastel-card-tag">Practice</span>
                  <h2 className="pastel-card-title">Try a Sample Answer</h2>
                  <p className="app-subtitle" style={{ color: '#111827' }}>
                    Select a sample response to prefill the tutor composer and jump back to the
                    interactive session.
                  </p>
                  <DemoHelpers onPrefill={handlePrefillAndOpenTutor} disabled={inputDisabled} />
                </section>

                <div>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => navigateTo('tutor')}
                  >
                    Go to Interactive Tutor
                  </button>
                </div>
              </main>
            )}

            {activePage === 'how-it-works' && (
              <main className="multi-page-grid" aria-label="How QUILO Works">
                <section className="composer-card">
                  <h2 className="problem-title">Socratic 3-Turn Tutoring Flow</h2>
                  <ul className="pastel-card-list" style={{ marginTop: '0.5rem' }}>
                    <li>
                      <strong>Turn 1:</strong> If your trace is complete and accurate, QUILO
                      immediately awards <em>Demonstrated Understanding</em>. If essential details
                      are missing, QUILO may ask 1 neutral clarifying question; otherwise it gives{' '}
                      <strong>Hint 1</strong>.
                    </li>
                    <li>
                      <strong>Turn 2:</strong> Correct traces earn <em>Developing</em> (or{' '}
                      <em>Demonstrated Understanding</em> if no hints were given). Incomplete traces
                      receive <strong>Hint 2</strong> (or Hint 1 if Turn 1 was a clarification).
                    </li>
                    <li>
                      <strong>Turn 3:</strong> Final opportunity to solve. If still incomplete, QUILO
                      reveals the worked trace table and assigns <em>Getting Started</em> with a
                      personalized next step.
                    </li>
                  </ul>
                </section>

                <section className="composer-card">
                  <h2 className="problem-title">Guardrails, Privacy &amp; Limits</h2>
                  <ul className="pastel-card-list" style={{ marginTop: '0.5rem' }}>
                    <li>
                      <strong>Server-Enforced Limits:</strong> Max 3 turns, 2 hints, and 1
                      clarifying question are enforced in signed server state.
                    </li>
                    <li>
                      <strong>Show Solution:</strong> Reveals the worked trace immediately, consumes
                      the current turn, and ends the run.
                    </li>
                    <li>
                      <strong>Zero Persistence:</strong> Learner messages are never stored in a
                      database or logged.
                    </li>
                  </ul>
                </section>

                <div>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => navigateTo('tutor')}
                  >
                    Start Practicing Binary Search
                  </button>
                </div>
              </main>
            )}
          </div>

          <section className="dark-stats-grid" aria-label="Session telemetry">
            <div className="dark-stat-card">
              <h2 className="dark-stat-title">Turn Budget</h2>
              <div className="dark-stat-value">
                {runState.turnsUsed}/{runState.maxTurns}
              </div>
              <div className="progress-track" aria-hidden="true">
                <div className="progress-fill" style={{ width: `${turnProgressPct}%` }} />
              </div>
              <p className="dark-stat-sub">
                {runState.completed ? 'Run complete' : 'Active Socratic session'}
              </p>
            </div>

            <div className="dark-stat-card">
              <h2 className="dark-stat-title">Guidance Used</h2>
              <div className="dark-stat-value">
                {runState.hintsGiven}/{runState.maxHints} Hints
              </div>
              <p className="dark-stat-sub">
                Clarification: {runState.clarificationUsed ? 'Used (1/1)' : 'Unused (0/1)'}
              </p>
            </div>

            <div className="dark-stat-card">
              <h2 className="dark-stat-title">Understanding Status</h2>
              <div className="dark-stat-value" style={{ fontSize: '1.15rem' }}>
                {runState.label ?? 'In Progress'}
              </div>
              <p className="dark-stat-sub">Target 31 in 9 sorted elements • O(log n)</p>
            </div>
          </section>
        </div>

        <aside className="bento-side-col" aria-label="3D AI Tutor and Concept Card guide">
          <h2 className="sr-only">Binary Search Reference Guide</h2>
          <QuiloBot3D
            runState={runState}
            isLoading={isLoading}
            lastAction={lastTutorMessage?.action}
            activePage={activePage}
          />

          <section className="pastel-card pastel-coral" aria-label="Algorithm rules">
            <span className="pastel-card-tag">Step Formula</span>
            <h3 className="pastel-card-title">How Binary Search Works</h3>
            <ul className="pastel-card-list">
              <li>Start: low = 0, high = 8</li>
              <li>mid = floor((low + high) / 2)</li>
              <li>If arr[mid] &lt; 31: low = mid + 1</li>
              <li>If arr[mid] &gt; 31: high = mid - 1</li>
            </ul>
          </section>

          <section className="pastel-card pastel-lavender" aria-label="Evaluation checkpoints">
            <span className="pastel-card-tag">Checkpoints</span>
            <h3 className="pastel-card-title">What to Include</h3>
            <ul className="pastel-card-list">
              <li>Every mid index checked in order</li>
              <li>How low and high update each step</li>
              <li>Final index where 31 is found</li>
              <li>Total middle elements inspected</li>
            </ul>
          </section>

          <section className="pastel-card pastel-cyan" aria-label="Understanding labels">
            <span className="pastel-card-tag">Rubric</span>
            <h3 className="pastel-card-title">Understanding Labels</h3>
            <ul className="pastel-card-list">
              <li>
                <strong>Demonstrated Understanding:</strong> Solved with 0 hints
              </li>
              <li>
                <strong>Developing:</strong> Solved after 1+ hints
              </li>
              <li>
                <strong>Getting Started:</strong> Needed worked solution
              </li>
            </ul>
          </section>

          <div className="pastel-card pastel-mint">
            <DemoHelpers onPrefill={handlePrefillAndOpenTutor} disabled={inputDisabled} />
          </div>
        </aside>

        <nav className="yellow-rail" aria-label="Quick actions">
          <div className="rail-badge" aria-hidden="true">
            Q
          </div>
          <div className="rail-actions">
            <a
              href="/"
              className="rail-btn"
              onClick={(event) => handleNavClick(event, 'tutor')}
              title="Tutor Page"
              aria-label="Go to Tutor Page"
            >
              T
            </a>
            <a
              href="/guide"
              className="rail-btn"
              onClick={(event) => handleNavClick(event, 'guide')}
              title="Concept Guide Page"
              aria-label="Go to Concept Guide Page"
            >
              G
            </a>
            <button
              type="button"
              className="rail-btn"
              onClick={handleStartNewRun}
              disabled={isLoading}
              title="Start New Run"
              aria-label="Quick Start New Run"
            >
              ↻
            </button>
            <button
              type="button"
              className="rail-btn"
              onClick={() => void sendTurn(draft, true)}
              disabled={inputDisabled}
              title="Show Solution"
              aria-label="Quick Show Solution"
            >
              ?
            </button>
          </div>
          <span className="array-index" style={{ fontWeight: 800 }}>
            AI
          </span>
        </nav>
      </div>
    </div>
  );
}

export default App;
