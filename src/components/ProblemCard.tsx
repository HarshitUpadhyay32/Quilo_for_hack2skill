import { useEffect, useState } from 'react';
import {
  CONCEPT_CARD,
  CONCEPT_CARD_CASES,
  getConceptCardCase,
} from '@shared/conceptCard';
import type { ConceptCardCaseId } from '@shared/types';

type PointerMode = 'low' | 'high';

interface ProblemCardProps {
  caseId: ConceptCardCaseId;
  onSelectCase: (nextCaseId: ConceptCardCaseId) => void;
  disabled?: boolean;
}

export function ProblemCard({ caseId, onSelectCase, disabled = false }: ProblemCardProps) {
  const activeCase = getConceptCardCase(caseId);
  const maxIndex = Math.max(0, activeCase.array.length - 1);
  const [scratchLow, setScratchLow] = useState(0);
  const [scratchHigh, setScratchHigh] = useState(maxIndex);
  const [pointerMode, setPointerMode] = useState<PointerMode>('low');

  useEffect(() => {
    setScratchLow(0);
    setScratchHigh(Math.max(0, activeCase.array.length - 1));
    setPointerMode('low');
  }, [activeCase.id, activeCase.array.length]);

  const handleLowChange = (nextLow: number) => {
    const clamped = Math.max(0, Math.min(nextLow, maxIndex));
    setScratchLow(clamped);
    if (clamped > scratchHigh) {
      setScratchHigh(clamped);
    }
  };

  const handleHighChange = (nextHigh: number) => {
    const clamped = Math.max(0, Math.min(nextHigh, maxIndex));
    setScratchHigh(clamped);
    if (clamped < scratchLow) {
      setScratchLow(clamped);
    }
  };

  const handleBlockClick = (idx: number) => {
    if (pointerMode === 'low') {
      handleLowChange(idx);
    } else {
      handleHighChange(idx);
    }
  };

  const resetScratchpad = () => {
    setScratchLow(0);
    setScratchHigh(maxIndex);
  };

  const activeCount =
    activeCase.array.length === 0 ? 0 : Math.max(0, scratchHigh - scratchLow + 1);

  return (
    <section className="card problem-card" aria-labelledby="problem-heading">
      <div className="case-switcher" role="group" aria-label="Concept Card practice cases">
        {CONCEPT_CARD_CASES.map((item) => (
          <button
            key={item.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelectCase(item.id)}
            className={`case-chip ${item.id === activeCase.id ? 'case-chip-active' : ''}`}
            aria-pressed={item.id === activeCase.id}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="problem-header">
        <div>
          <h2 id="problem-heading" className="problem-title">
            Concept Card: {CONCEPT_CARD.topic}
          </h2>
          <p className="problem-brief" style={{ marginBottom: 0, marginTop: '0.25rem' }}>
            <strong>Mission:</strong> Trace how Binary Search handles target{' '}
            <strong>{activeCase.target}</strong>. You can trace step-by-step or ask any Binary
            Search conceptual question.
          </p>
        </div>
        <span className="target-badge">Target: {activeCase.target}</span>
      </div>

      <div className="vault-stage">
        {activeCase.array.length === 0 ? (
          <div className="empty-vault-banner">
            Empty array <code>[]</code> — initial <code>low = 0</code>, <code>high = -1</code>
          </div>
        ) : (
          <ol className="array-grid" aria-label="Sorted array with indices">
            {activeCase.array.map((value, idx) => {
              const inRange = idx >= scratchLow && idx <= scratchHigh;
              const isLow = idx === scratchLow;
              const isHigh = idx === scratchHigh;
              return (
                <li key={idx} className="array-slot">
                  <button
                    type="button"
                    onClick={() => handleBlockClick(idx)}
                    className={`array-cell array-cell-3d ${
                      inRange ? 'array-cell-active' : 'array-cell-dimmed'
                    }`}
                    aria-label={`Index ${idx}, value ${value}. Click to set ${pointerMode} pointer to ${idx}`}
                  >
                    <span className="array-index">idx {idx}</span>
                    <span className="array-value">{value}</span>
                    {(isLow || isHigh) && (
                      <span
                        className={`array-pointer ${
                          isLow && isHigh
                            ? 'pointer-both'
                            : isLow
                              ? 'pointer-low'
                              : 'pointer-high'
                        }`}
                      >
                        {isLow && isHigh ? 'L / H' : isLow ? 'LOW' : 'HIGH'}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
        )}
      </div>

      {activeCase.array.length > 0 && (
        <div className="scratchpad-bar" aria-label="Interactive range scratchpad">
          <span className="scratchpad-label">3D Range Scratchpad:</span>
          <div className="pointer-toggle" role="group" aria-label="Click-to-set pointer mode">
            <button
              type="button"
              className={`pointer-mode-btn ${pointerMode === 'low' ? 'pointer-mode-active' : ''}`}
              onClick={() => setPointerMode('low')}
            >
              Click sets LOW
            </button>
            <button
              type="button"
              className={`pointer-mode-btn ${
                pointerMode === 'high' ? 'pointer-mode-active' : ''
              }`}
              onClick={() => setPointerMode('high')}
            >
              Click sets HIGH
            </button>
          </div>
          <label className="scratchpad-control">
            <span>low</span>
            <input
              type="number"
              min={0}
              max={maxIndex}
              value={scratchLow}
              onChange={(e) => handleLowChange(Number(e.target.value))}
              aria-label="Scratchpad low index"
            />
          </label>
          <label className="scratchpad-control">
            <span>high</span>
            <input
              type="number"
              min={0}
              max={maxIndex}
              value={scratchHigh}
              onChange={(e) => handleHighChange(Number(e.target.value))}
              aria-label="Scratchpad high index"
            />
          </label>
          <span className="range-size-pill">
            Window: {activeCount} {activeCount === 1 ? 'element' : 'elements'}
          </span>
          <button
            type="button"
            className="btn btn-secondary scratchpad-reset"
            onClick={resetScratchpad}
          >
            Reset Range
          </button>
        </div>
      )}
    </section>
  );
}
