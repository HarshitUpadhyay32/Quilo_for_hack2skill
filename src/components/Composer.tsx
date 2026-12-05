import type { FormEvent } from 'react';
import { MAX_MESSAGE_LENGTH } from '@shared/rules';

const TRACE_TEMPLATE = [
  'Initial: low = 0, high = 8',
  'Step 1: mid = , array[mid] = , comparison = , update = ',
  'Step 2: mid = , array[mid] = , comparison = , update = ',
  'Final index: , Middle elements inspected: ',
].join('\n');

interface ComposerProps {
  draft: string;
  onDraftChange: (value: string) => void;
  onSubmit: (message: string) => void;
  onShowSolution: () => void;
  disabled: boolean;
  isLoading: boolean;
}

export function Composer({
  draft,
  onDraftChange,
  onSubmit,
  onShowSolution,
  disabled,
  isLoading,
}: ComposerProps) {
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (disabled) return;
    const toSend = draft;
    onDraftChange('');
    onSubmit(toSend);
  };

  return (
    <section className="composer-card" aria-label="Answer composer">
      <form className="composer-form" onSubmit={handleSubmit}>
        <label htmlFor="learner-input" className="composer-label">
          Your binary search trace (max {MAX_MESSAGE_LENGTH} characters)
        </label>
        <textarea
          id="learner-input"
          className="composer-textarea"
          value={draft}
          onChange={(e) => onDraftChange(e.target.value)}
          maxLength={MAX_MESSAGE_LENGTH}
          disabled={disabled}
          placeholder="Example: Start with low=0, high=8, mid=4 (23 < 31), so low=5..."
          aria-describedby="composer-help"
        />
        <div className="composer-actions">
          <span id="composer-help" className="app-subtitle">
            {draft.length}/{MAX_MESSAGE_LENGTH} characters
          </span>
          <div className="button-group">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onDraftChange(TRACE_TEMPLATE)}
              disabled={disabled}
            >
              Insert Template
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onShowSolution}
              disabled={disabled}
            >
              Show Solution
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={disabled}
              aria-busy={isLoading}
            >
              {isLoading ? 'Sending…' : 'Submit'}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
