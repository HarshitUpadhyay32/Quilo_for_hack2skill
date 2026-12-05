import { lazy, Suspense, useState } from 'react';
import { ChatLog } from '@src/components/ChatLog';
import { Composer } from '@src/components/Composer';
import { DemoHelpers } from '@src/components/DemoHelpers';
import { FallbackBanner } from '@src/components/FallbackBanner';
import { ProblemCard } from '@src/components/ProblemCard';
import { StatusBar } from '@src/components/StatusBar';
import { useRun } from '@src/hooks/useRun';

const SummaryCard = lazy(() => import('@src/components/SummaryCard'));
const SolutionTable = lazy(() => import('@src/components/SolutionTable'));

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

  const inputDisabled = isLoading || runState.completed || !hasToken;

  const handleStartNewRun = () => {
    setDraft('');
    void startNewRun();
  };

  const turnProgressPct = Math.round((runState.turnsUsed / runState.maxTurns) * 100);

  return (
    <div className="bento-frame">
      <div className="bento-main-col">
        <div className="workspace-card">
          <header className="app-header">
            <div className="brand-lockup">
              <img
                src="/quilo-logo.png"
                alt="QUILO — Teach, Don't Tell"
                className="brand-logo"
              />
              <div>
                <h1 className="app-title">QUILO</h1>
                <p className="app-subtitle">Teach, Don&apos;t Tell — Binary Search AI Tutor</p>
              </div>
            </div>
            <div className="header-controls">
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

          <main style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <ProblemCard />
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
            <p className="dark-stat-sub">
              Target 31 in 9 sorted elements • O(log n)
            </p>
          </div>
        </section>
      </div>

      <aside className="bento-side-col" aria-label="Concept Card guide and helpers">
        <div className="side-header">
          <h2>Learning Guide (3)</h2>
          <p>Binary Search Concept Card</p>
        </div>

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
          <DemoHelpers onPrefill={setDraft} disabled={inputDisabled} />
        </div>
      </aside>

      <nav className="yellow-rail" aria-label="Quick actions">
        <div className="rail-badge" aria-hidden="true">
          Q
        </div>
        <div className="rail-actions">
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
  );
}

export default App;
