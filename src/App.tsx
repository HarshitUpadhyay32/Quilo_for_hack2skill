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

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1 className="app-title">Teach, Don&apos;t Tell</h1>
          <p className="app-subtitle">Socratic AI Learning Companion — Binary Search</p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleStartNewRun}
          disabled={isLoading}
        >
          Start New Run
        </button>
      </header>

      <main className="app-shell" style={{ padding: 0 }}>
        <ProblemCard />
        <StatusBar state={runState} />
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
          <Suspense fallback={<div className="card">Loading summary…</div>}>
            <SummaryCard
              summary={summary}
              onStartNewRun={handleStartNewRun}
              isLoading={isLoading}
            />
          </Suspense>
        )}

        {solution && (
          <Suspense fallback={<div className="card">Loading solution table…</div>}>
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

        <DemoHelpers onPrefill={setDraft} disabled={inputDisabled} />
      </main>
    </div>
  );
}

export default App;
