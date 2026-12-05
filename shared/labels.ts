import type { UnderstandingLabel } from './types.js';

export const DEFAULT_EXTENSION_NEXT_STEP =
  'Try tracing binary search on [1, 4, 7, 10, 13] with absent target 6 to practice termination when low > high.';

export function assignUnderstandingLabel(params: {
  solved: boolean;
  hintsGiven: number;
  revealed: boolean;
}): UnderstandingLabel {
  if (params.revealed || !params.solved) {
    return 'Getting Started';
  }
  if (params.hintsGiven === 0) {
    return 'Demonstrated Understanding';
  }
  return 'Developing';
}
