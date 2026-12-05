import type { PublicRunState } from '@shared/types';

interface StatusBarProps {
  state: PublicRunState;
}

export function StatusBar({ state }: StatusBarProps) {
  return (
    <section className="status-bar" aria-label="Run progress">
      <span className="status-pill">
        Turn {state.turnsUsed}/{state.maxTurns}
      </span>
      <span className="status-pill">
        Hints {state.hintsGiven}/{state.maxHints}
      </span>
      <span className="status-pill">
        Clarification {state.clarificationUsed ? 'used' : 'unused'}
      </span>
    </section>
  );
}
