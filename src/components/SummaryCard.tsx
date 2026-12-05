import { useEffect, useRef } from 'react';
import type { SummaryPayload } from '@shared/types';

interface SummaryCardProps {
  summary: SummaryPayload;
  onStartNewRun: () => void;
  isLoading: boolean;
}

export default function SummaryCard({
  summary,
  onStartNewRun,
  isLoading,
}: SummaryCardProps) {
  const headingRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section className="card summary-card" aria-labelledby="summary-heading">
      <h2 id="summary-heading" ref={headingRef} tabIndex={-1} className="problem-title">
        Session Summary
      </h2>
      <div className="summary-label" aria-label="Understanding label">
        {summary.label}
      </div>
      <p>
        <strong>Evidence:</strong> {summary.reason}
      </p>
      <p>
        <strong>Recommended next step:</strong> {summary.nextStep}
      </p>
      <button
        type="button"
        className="btn btn-primary"
        onClick={onStartNewRun}
        disabled={isLoading}
      >
        Start New Run
      </button>
    </section>
  );
}
