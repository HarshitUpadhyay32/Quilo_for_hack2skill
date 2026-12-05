import { CONCEPT_CARD } from '@shared/conceptCard';

interface DemoHelpersProps {
  onPrefill: (text: string) => void;
  disabled: boolean;
}

export function DemoHelpers({ onPrefill, disabled }: DemoHelpersProps) {
  return (
    <details className="card demo-helpers">
      <summary>Demo helpers (prefill sample answers)</summary>
      <p className="app-subtitle">
        Prefills the input box only. Submissions still go through the normal server flow and turn
        limits.
      </p>
      <div className="demo-buttons">
        <button
          type="button"
          className="btn btn-secondary"
          disabled={disabled}
          onClick={() => onPrefill(CONCEPT_CARD.sampleAnswers.fullyCorrect)}
        >
          Fully correct
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          disabled={disabled}
          onClick={() => onPrefill(CONCEPT_CARD.sampleAnswers.partial)}
        >
          Partial answer
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          disabled={disabled}
          onClick={() => onPrefill(CONCEPT_CARD.sampleAnswers.oneByOneScanning)}
        >
          One-by-one scanning
        </button>
      </div>
    </details>
  );
}
