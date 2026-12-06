import { useState } from 'react';
import { CONCEPT_CARD } from '@shared/conceptCard';

type PointerMode = 'low' | 'high';

export function ProblemCard() {
  const maxIndex = CONCEPT_CARD.array.length - 1;
  const [scratchLow, setScratchLow] = useState(0);
  const [scratchHigh, setScratchHigh] = useState(maxIndex);
  const [pointerMode, setPointerMode] = useState<PointerMode>('low');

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

  const activeCount = Math.max(0, scratchHigh - scratchLow + 1);

  return (
    <section className="card problem-card" aria-labelledby="problem-heading">
      <div className="problem-header">
        <div>
          <h2 id="problem-heading" className="problem-title">
            Concept Card: {CONCEPT_CARD.topic}
          </h2>
          <p className="problem-brief" style={{ marginBottom: 0, marginTop: '0.25rem' }}>
            <strong>Mission:</strong> Trace how Binary Search locates{' '}
            <strong>{CONCEPT_CARD.target}</strong>. Click any 3D memory block below to practice
            narrowing <code>low</code> and <code>high</code>, then explain every step.
          </p>
        </div>
        <span className="target-badge">Target: {CONCEPT_CARD.target}</span>
      </div>

      <div className="vault-stage">
        <ol className="array-grid" aria-label="Sorted array with indices">
          {CONCEPT_CARD.array.map((value, idx) => {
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
      </div>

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
            className={`pointer-mode-btn ${pointerMode === 'high' ? 'pointer-mode-active' : ''}`}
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
    </section>
  );
}
