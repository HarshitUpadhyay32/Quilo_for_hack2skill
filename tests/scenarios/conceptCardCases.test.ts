import { describe, expect, it } from 'vitest';
import { CONCEPT_CARD_CASES, getConceptCardCase } from '@shared/conceptCard';
import { createInitialRunState } from '@shared/rules';
import { MockProvider } from '@server/providers/mockProvider';
import { analyzeLearnerAnswer } from '@server/services/answerChecker';
import { checkForLeakage } from '@server/services/leakGuard';
import { signStateToken } from '@server/services/stateTokenService';
import { processTutorTurn } from '@server/services/tutorService';

const SECRET = 'test-signing-secret-at-least-32-chars';

describe('All 6 Concept Card cases & conceptual Q&A', () => {
  const provider = new MockProvider();

  it('supports Show Solution reveal with exact trace for all 6 Concept Card cases', async () => {
    for (const c of CONCEPT_CARD_CASES) {
      const token = signStateToken(createInitialRunState(`case-${c.id}`, c.id), SECRET);
      const res = await processTutorTurn({
        stateToken: token,
        rawMessage: '',
        showSolution: true,
        signingSecret: SECRET,
        provider,
      });
      expect(res.response.state.caseId).toBe(c.id);
      expect(res.response.action).toBe('REVEAL');
      expect(res.response.state.completed).toBe(true);
      expect(res.response.solution).toEqual(c.referenceTrace);
    }
  });

  it('assesses correct traces on non-primary Concept Card cases', async () => {
    const absentToken = signStateToken(
      createInitialRunState('absent-run', 'absent-target'),
      SECRET
    );
    const resAbsent = await processTutorTurn({
      stateToken: absentToken,
      rawMessage:
        'Start low=0 high=4. Checks mid=2 (7>6 -> high=1), mid=0 (1<6 -> low=1), mid=1 (4<6 -> low=2). Since low > high, target 6 is not found, return -1.',
      showSolution: false,
      signingSecret: SECRET,
      provider,
    });
    expect(resAbsent.response.action).toBe('ASSESS_ONLY');
    expect(resAbsent.response.state.label).toBe('Demonstrated Understanding');

    const emptyToken = signStateToken(
      createInitialRunState('empty-run', 'empty-array'),
      SECRET
    );
    const resEmpty = await processTutorTurn({
      stateToken: emptyToken,
      rawMessage: 'The array is empty so low > high immediately and it returns -1.',
      showSolution: false,
      signingSecret: SECRET,
      provider,
    });
    expect(resEmpty.response.action).toBe('ASSESS_ONLY');
    expect(resEmpty.response.state.label).toBe('Demonstrated Understanding');
  });

  it('detects conceptual Binary Search questions and answers without leaking', async () => {
    const findings = analyzeLearnerAnswer('Why does Binary Search require a sorted array?');
    expect(findings.isConceptQuestion).toBe(true);
    expect(findings.isOffTopic).toBe(false);
    expect(findings.isMissingEssentialInfo).toBe(false);

    const token = signStateToken(createInitialRunState('concept-q', 'primary-31'), SECRET);
    const res = await processTutorTurn({
      stateToken: token,
      rawMessage: 'Why does Binary Search require a sorted array?',
      showSolution: false,
      signingSecret: SECRET,
      provider,
    });
    expect(res.response.action).toBe('CLARIFY_OR_HINT1');
    expect(res.response.tutorMessage.toLowerCase()).toContain('sorted');
    expect(
      checkForLeakage(
        res.response.tutorMessage,
        res.response.action,
        createInitialRunState('check', 'primary-31')
      ).leaked
    ).toBe(false);
  });

  it('blocks early leakage for non-primary Concept Card cases', () => {
    const firstCase = getConceptCardCase('first-element');
    const state = createInitialRunState('leak-first', firstCase.id);
    expect(
      checkForLeakage('Check mids 3, 1, 0 to get index 0.', 'CLARIFY_OR_HINT1', state).leaked
    ).toBe(true);
  });
});
