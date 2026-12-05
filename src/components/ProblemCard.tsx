import { CONCEPT_CARD } from '@shared/conceptCard';

export function ProblemCard() {
  return (
    <section className="card problem-card" aria-labelledby="problem-heading">
      <div className="problem-header">
        <h2 id="problem-heading" className="problem-title">
          Concept Card: {CONCEPT_CARD.topic}
        </h2>
        <span className="target-badge">Target: {CONCEPT_CARD.target}</span>
      </div>
      <ol className="array-grid" aria-label="Sorted array with indices">
        {CONCEPT_CARD.array.map((value, idx) => (
          <li key={idx} className="array-cell">
            <span className="array-index">idx {idx}</span>
            <span className="array-value">{value}</span>
          </li>
        ))}
      </ol>
      <p className="app-subtitle">
        Trace binary search to find <strong>{CONCEPT_CARD.target}</strong>. Include the{' '}
        <code>mid</code> index sequence, <code>low</code>/<code>high</code> updates, final index,
        and number of middle elements inspected.
      </p>
    </section>
  );
}
