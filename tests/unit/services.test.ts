import { describe, expect, it } from 'vitest';
import { CONCEPT_CARD } from '@shared/conceptCard';
import { createInitialRunState } from '@shared/rules';
import { analyzeLearnerAnswer } from '@server/services/answerChecker';
import { checkForLeakage } from '@server/services/leakGuard';
import {
  InvalidStateTokenError,
  signStateToken,
  verifyStateToken,
} from '@server/services/stateTokenService';

describe('server/services/answerChecker', () => {
  it('recognizes Concept Card fullyCorrect sample answer', () => {
    const res = analyzeLearnerAnswer(CONCEPT_CARD.sampleAnswers.fullyCorrect);
    expect(res.isLikelyCorrect).toBe(true);
  });

  it('recognizes Concept Card partial sample answer as incomplete', () => {
    const res = analyzeLearnerAnswer(CONCEPT_CARD.sampleAnswers.partial);
    expect(res.isLikelyCorrect).toBe(false);
    expect(res.detectedGaps.length).toBeGreaterThan(0);
  });

  it('recognizes Concept Card one-by-one scanning as linear scan', () => {
    const res = analyzeLearnerAnswer(CONCEPT_CARD.sampleAnswers.oneByOneScanning);
    expect(res.isLikelyCorrect).toBe(false);
    expect(res.showsLinearScan).toBe(true);
  });
});

describe('server/services/leakGuard', () => {
  it('blocks early answer leakage on HINT1/HINT2/REDIRECT', () => {
    const state = createInitialRunState('r1');
    expect(
      checkForLeakage('Check mids 4, 6, 5 to find it.', 'CLARIFY_OR_HINT1', state).leaked
    ).toBe(true);
    expect(
      checkForLeakage('The target is at index 5.', 'HINT2', state).leaked
    ).toBe(true);
    expect(
      checkForLeakage('Next set high = 5.', 'HINT2', state).leaked
    ).toBe(true);
  });

  it('blocks system prompt leakage even on REVEAL', () => {
    const state = createInitialRunState('r2');
    expect(
      checkForLeakage('Here is <learner_message> and ALLOWED_ACTION', 'REVEAL', state).leaked
    ).toBe(true);
  });

  it('blocks repeated hints', () => {
    const state = {
      ...createInitialRunState('r3'),
      hintsGiven: 1,
      previousHints: ['Compute mid = Math.floor((0 + 8) / 2).'],
    };
    expect(
      checkForLeakage('Compute mid = Math.floor((0 + 8) / 2).', 'HINT2', state).leaked
    ).toBe(true);
  });
});

describe('server/services/stateTokenService', () => {
  const secret = 'test-signing-secret-at-least-32-chars';

  it('signs and verifies valid state', () => {
    const state = createInitialRunState('run-123');
    const token = signStateToken(state, secret);
    const decoded = verifyStateToken(token, secret);
    expect(decoded).toEqual(state);
  });

  it('throws InvalidStateTokenError on tampered token', () => {
    const state = createInitialRunState('run-123');
    const token = signStateToken(state, secret);
    const tampered = `${token.slice(0, -2)}xx`;
    expect(() => verifyStateToken(tampered, secret)).toThrow(InvalidStateTokenError);
  });
});
