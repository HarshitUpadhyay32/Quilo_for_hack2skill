import { lazy, Suspense, useEffect, useState } from 'react';
import { ChatLog } from '@src/components/ChatLog';
import { Composer } from '@src/components/Composer';
import { DemoHelpers } from '@src/components/DemoHelpers';
import { FallbackBanner } from '@src/components/FallbackBanner';
import { NeonTubesCanvas } from '@src/components/NeonTubesCanvas';
import { ProblemCard } from '@src/components/ProblemCard';
import { StatusBar } from '@src/components/StatusBar';
import { useRun } from '@src/hooks/useRun';

const SummaryCard = lazy(() => import('@src/components/SummaryCard'));
const SolutionTable = lazy(() => import('@src/components/SolutionTable'));

type PageId = 'tutor' | 'guide' | 'how-it-works';

function readPageFromLocation(): PageId {
  if (typeof window === 'undefined') return 'tutor';
  const path = window.location.pathname.toLowerCase();
  if (path === '/guide') return 'guide';
  if (path === '/how-it-works') return 'how-it-works';
  return 'tutor';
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
  const [activePage, setActivePage] = useState<PageId>(readPageFromLocation);

  useEffect(() => {
    const onPopState = () => setActivePage(readPageFromLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = (page: PageId) => {
    setActivePage(page);
    const targetPath = page === 'tutor' ? '/' : `/${page}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
  };

  const inputDisabled = isLoading || runState.completed || !hasToken;

  const handleStartNewRun = () => {
    setDraft('');
    void startNewRun();
    navigateTo('tutor');
  };

  const handlePrefillAndOpenTutor = (text: string) => {
    setDraft(text);
    navigateTo('tutor');
  };

  return (
    <div className="app-root">
      <NeonTubesCanvas />

      <header className="nb-header">
        <div className="nb-header-inner">
          <div className="nb-brand">
            <div className="nb-logo-diamond" aria-hidden="true">
              <span className="nb-logo-icon">Q</span>
            </div>
            <span className="nb-brand-text">QUILO</span>
          </div>

          <nav className="nb-nav" aria-label="Primary navigation">
            <button
              type="button"
              className={`nb-nav-link ${activePage === 'tutor' ? 'nb-nav-link-active' : ''}`}
              aria-current={activePage === 'tutor' ? 'page' : undefined}
              onClick={() => navigateTo('tutor')}
            >
              Tutor
            </button>
            <button
              type="button"
              className={`nb-nav-link ${activePage === 'guide' ? 'nb-nav-link-active' : ''}`}
              aria-current={activePage === 'guide' ? 'page' : undefined}
              onClick={() => navigateTo('guide')}
            >
              Concept Guide
            </button>
            <button
              type="button"
              className={`nb-nav-link ${
                activePage === 'how-it-works' ? 'nb-nav-link-active' : ''
              }`}
              aria-current={activePage === 'how-it-works' ? 'page' : undefined}
              onClick={() => navigateTo('how-it-works')}
            >
              How It Works
            </button>
          </nav>

          <button
            type="button"
            className="nb-cta-outline"
            onClick={handleStartNewRun}
            disabled={isLoading}
          >
            Start New Run
          </button>
        </div>
      </header>

      <div className="container-7xl">
        <section className="nb-hero" aria-label="Introduction">
          <div className="neon-status-badge">
            <span className="neon-pulse-dot" aria-hidden="true" />
            <span>YOUR AI COMPANION &amp; TUTOR • BINARY SEARCH</span>
          </div>

          <h1 className="nb-hero-headline">
            QUILO
            <br />
            <span className="vibrant-gradient-text">TEACH, DON&apos;T TELL</span>
          </h1>

          <p className="nb-hero-sub">
            Master Binary Search through Socratic questioning and progressive hints. Trace the
            sorted array step by step—three turns, two hints, zero spoilers.
          </p>

          <div className="nb-hero-ctas">
            <button
              type="button"
              className="btn btn-lime"
              onClick={handleStartNewRun}
              disabled={isLoading}
            >
              Start Fresh Run
            </button>
            <button
              type="button"
              className="btn btn-glass"
              onClick={() => {
                navigateTo('tutor');
                void sendTurn(draft, true);
              }}
              disabled={inputDisabled}
            >
              <span className="play-circle" aria-hidden="true">
                ▶
              </span>
              <span>Show Solution</span>
            </button>
          </div>
        </section>

        <div className="nb-workspace">
          <div className="nb-main-col">
            <StatusBar state={runState} />

            {activePage === 'tutor' && (
              <main style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <ProblemCard />
                <FallbackBanner visible={fallbackMode} />

                {errorMessage && (
                  <div className="banner banner-error" role="alert">
                    <span>{errorMessage}</span>
                    {canRetry && (
                      <button
                        type="button"
                        className="btn btn-glass"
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
                    <SolutionTable steps={solution} />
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
                <section className="guide-card guide-card-magenta">
                  <span className="guide-tag">Step Formula</span>
                  <h2 className="guide-title">How Binary Search Works</h2>
                  <ul className="guide-list">
                    <li>Initialize inclusive bounds: low = 0, high = 8.</li>
                    <li>Compute middle index: mid = floor((low + high) / 2).</li>
                    <li>If array[mid] === target (31), the search succeeds.</li>
                    <li>If array[mid] &lt; 31, discard left half: set low = mid + 1.</li>
                    <li>If array[mid] &gt; 31, discard right half: set high = mid - 1.</li>
                    <li>Repeat while low &lt;= high. Time: O(log n), Space: O(1).</li>
                  </ul>
                </section>

                <section className="guide-card guide-card-cyan">
                  <span className="guide-tag">Checkpoints</span>
                  <h2 className="guide-title">What Your Trace Should Include</h2>
                  <ul className="guide-list">
                    <li>Initial values of low and high (0 and 8).</li>
                    <li>Every middle index (mid) and array[mid] checked in order.</li>
                    <li>How low or high updates after each comparison.</li>
                    <li>Final index where target 31 is located.</li>
                    <li>Total number of middle elements inspected.</li>
                  </ul>
                </section>

                <section className="guide-card guide-card-lime">
                  <span className="guide-tag">Rubric</span>
                  <h2 className="guide-title">Understanding Labels</h2>
                  <ul className="guide-list">
                    <li>
                      <strong>Demonstrated Understanding:</strong> Correct before any hint.
                    </li>
                    <li>
                      <strong>Developing:</strong> Correct after 1 or 2 progressive hints.
                    </li>
                    <li>
                      <strong>Getting Started:</strong> Required the worked reference solution.
                    </li>
                  </ul>
                </section>

                <div>
                  <button
                    type="button"
                    className="btn btn-lime"
                    onClick={() => navigateTo('tutor')}
                  >
                    Go to Interactive Tutor
                  </button>
                </div>
              </main>
            )}

            {activePage === 'how-it-works' && (
              <main className="multi-page-grid" aria-label="How QUILO Works">
                <section className="guide-card guide-card-cyan">
                  <span className="guide-tag">Flow Rules</span>
                  <h2 className="guide-title">Socratic 3-Turn Tutoring Flow</h2>
                  <ul className="guide-list">
                    <li>
                      <strong>Turn 1:</strong> Complete traces award Demonstrated Understanding.
                      Incomplete traces get 1 neutral clarification or Hint 1.
                    </li>
                    <li>
                      <strong>Turn 2:</strong> Correct traces earn Developing. Incomplete traces
                      receive Hint 2 (or Hint 1 if Turn 1 was a clarification).
                    </li>
                    <li>
                      <strong>Turn 3:</strong> Final attempt. Otherwise QUILO reveals the worked
                      trace table and assigns Getting Started.
                    </li>
                  </ul>
                </section>

                <section className="guide-card guide-card-magenta">
                  <span className="guide-tag">Security &amp; Privacy</span>
                  <h2 className="guide-title">Guardrails &amp; Limits</h2>
                  <ul className="guide-list">
                    <li>Max 3 turns, 2 hints, and 1 clarification enforced in signed server state.</li>
                    <li>Show Solution reveals immediately, consumes 1 turn, and ends the run.</li>
                    <li>Zero database persistence and zero learner message logging.</li>
                  </ul>
                </section>

                <div>
                  <button
                    type="button"
                    className="btn btn-lime"
                    onClick={() => navigateTo('tutor')}
                  >
                    Start Practicing Binary Search
                  </button>
                </div>
              </main>
            )}
          </div>

          <aside className="nb-side-col" aria-label="Concept Card guide and helpers">
            <section className="guide-card guide-card-magenta">
              <span className="guide-tag">Step Formula</span>
              <h2 className="guide-title">Binary Search Rules</h2>
              <ul className="guide-list">
                <li>Start: low = 0, high = 8</li>
                <li>mid = floor((low + high) / 2)</li>
                <li>arr[mid] &lt; 31 → low = mid + 1</li>
                <li>arr[mid] &gt; 31 → high = mid - 1</li>
              </ul>
            </section>

            <section className="guide-card guide-card-cyan">
              <span className="guide-tag">Rubric</span>
              <h2 className="guide-title">Understanding Labels</h2>
              <ul className="guide-list">
                <li>Demonstrated Understanding (0 hints)</li>
                <li>Developing (1+ hints)</li>
                <li>Getting Started (worked solution)</li>
              </ul>
            </section>

            <div className="guide-card guide-card-lime">
              <DemoHelpers onPrefill={handlePrefillAndOpenTutor} disabled={inputDisabled} />
            </div>
          </aside>
        </div>
      </div>

      <footer className="nb-footer">
        <div className="nb-footer-inner">
          <div className="interaction-protocol-card">
            <span className="protocol-cursor" aria-hidden="true">
              ✦
            </span>
            <div>
              <div className="protocol-label">Interaction Protocol</div>
              <div className="protocol-desc">
                Move cursor to bend 3D neon tubes • Click anywhere to shift spectrum
              </div>
            </div>
          </div>

          <div className="social-grid" aria-label="Quick navigation tiles">
            <a
              href="https://github.com/HarshitUpadhyay32/Quilo_for_hack2skill"
              target="_blank"
              rel="noreferrer"
              className="social-tile social-tile-magenta"
              aria-label="GitHub Repository"
            >
              GH
            </a>
            <button
              type="button"
              className="social-tile social-tile-cyan"
              onClick={() => navigateTo('guide')}
              aria-label="Concept Guide"
            >
              GD
            </button>
            <button
              type="button"
              className="social-tile social-tile-lime"
              onClick={handleStartNewRun}
              disabled={isLoading}
              aria-label="Reset Run"
            >
              ↻
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
