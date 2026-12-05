import { useState } from 'react';
import { CONCEPT_CARD } from '@shared/conceptCard';

export function ProblemCard() {
  const maxIndex = CONCEPT_CARD.array.length - 1;
  const [scratchLow, setScratchLow] = useState(0);
  const [scratchHigh, setScratchHigh] = useState(maxIndex);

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

  const resetScratchpad = () => {
    setScratchLow(0);
    setScratchHigh(maxIndex);
  };

  return (
    <section className="card problem-card" aria-labelledby="problem-heading">
      <div className="problem-header">
        <h2 id="problem-heading" className="problem-title">
          Concept Card: {CONCEPT_CARD.topic}
        </h2>
        <span className="target-badge">Target: {CONCEPT_CARD.target}</span>
      </div>

      <p className="problem-brief">
        <strong>Mission:</strong> Trace how Binary Search locates{' '}
        <strong>{CONCEPT_CARD.target}</strong> in this zero-indexed sorted array. At each step,
        compute <code>mid = floor((low + high) / 2)</code>, compare{' '}
        <code>array[mid]</code> with <strong>{CONCEPT_CARD.target}</strong>, and discard half the
        range until found.
      </p>

      <ol className="array-grid" aria-label="Sorted array with indices">
        {CONCEPT_CARD.array.map((value, idx) => {
          const inRange = idx >= scratchLow && idx <= scratchHigh;
          const isLow = idx === scratchLow;
          const isHigh = idx === scratchHigh;
          return (
            <li
              key={idx}
              className={`array-cell ${inRange ? 'array-cell-active' : 'array-cell-dimmed'}`}
            >
              <span className="array-index">idx {idx}</span>
              <span className="array-value">{value}</span>
              {(isLow || isHigh) && (
                <span className="array-pointer">
                  {isLow && isHigh ? 'L / H' : isLow ? 'low' : 'high'}
                </span>
              )}
            </li>
          );
        })}
      </ol>

      <div className="scratchpad-bar" aria-label="Interactive range scratchpad">
        <span className="scratchpad-label">Range Scratchpad:</span>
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
