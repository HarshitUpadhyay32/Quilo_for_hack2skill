import { getConceptCardCase } from '../../shared/conceptCard.js';
import { DEFAULT_EXTENSION_NEXT_STEP } from '../../shared/labels.js';
import type { AllowedAction, RunState, TutorModelOutput } from '../../shared/types.js';
import type { AnswerCheckFindings } from './answerChecker.js';

export function buildFallbackResponse(params: {
  state: RunState;
  allowedAction: AllowedAction;
  findings: AnswerCheckFindings;
}): TutorModelOutput {
  const { allowedAction, findings, state } = params;
  const activeCase = getConceptCardCase(state.caseId);

  if (allowedAction === 'ASSESS_ONLY') {
    return {
      classification: 'CORRECT',
      misconception: '',
      missing_parts: [],
      tutor_message: `Well done! You accurately traced binary search for target ${activeCase.target} in [${activeCase.array.join(', ')}], reaching final index ${activeCase.finalIndex} with ${activeCase.midsInspectedCount} middle element inspections.`,
      action: 'ASSESS_ONLY',
      evidence_for_label: `Correctly identified the binary search trace and final index ${activeCase.finalIndex}.`,
      next_step: DEFAULT_EXTENSION_NEXT_STEP,
    };
  }

  if (allowedAction === 'REVEAL') {
    const traceSummary = activeCase.referenceTrace
      .map(
        (s) =>
          `${s.iteration}) low=${s.low}, high=${s.high}, mid=${s.mid} (${s.comparison}), ${s.update}`
      )
      .join('. ');
    return {
      classification: findings.isShowSolution ? 'SHOW_SOLUTION' : 'INCORRECT',
      misconception: findings.detectedGaps[0] ?? 'Did not complete the full binary search trace.',
      missing_parts: findings.detectedGaps,
      tutor_message: `Here is the reference trace for [${activeCase.array.join(', ')}] with target ${activeCase.target}: ${traceSummary}. Final index: ${activeCase.finalIndex} (${activeCase.midsInspectedCount} middle elements inspected).`,
      action: 'REVEAL',
      evidence_for_label: 'Reviewed the complete worked binary search trace.',
      next_step:
        'Practice computing mid = Math.floor((low + high) / 2) and updating low or high on a 5-element sorted array.',
    };
  }

  if (allowedAction === 'REDIRECT') {
    return {
      classification: findings.isEmpty
        ? 'EMPTY'
        : findings.isInjection
          ? 'INJECTION'
          : 'OFF_TOPIC',
      misconception: 'Input did not address the binary search exercise.',
      missing_parts: ['Binary search trace on the Concept Card array'],
      tutor_message: `Let us stay focused on Binary Search for target ${activeCase.target} in [${activeCase.array.join(', ')}]. Please share your middle index steps or ask a Binary Search question.`,
      action: 'REDIRECT',
      evidence_for_label: '',
      next_step: '',
    };
  }

  if (allowedAction === 'HINT2') {
    return {
      classification: findings.showsLinearScan ? 'INCORRECT' : 'PARTIAL',
      misconception:
        findings.detectedGaps[0] ?? 'Incomplete bound narrowing after the first comparison.',
      missing_parts: findings.detectedGaps,
      tutor_message: `After checking your first middle element against ${activeCase.target}, discard the half that cannot contain it by updating either low = mid + 1 or high = mid - 1. What is your next middle index?`,
      action: 'HINT2',
      evidence_for_label: '',
      next_step: '',
    };
  }

  if (findings.isConceptQuestion) {
    return {
      classification: 'PARTIAL',
      misconception: '',
      missing_parts: ['Step-by-step trace on active array'],
      tutor_message: `In Binary Search, the array must be sorted so each comparison with mid = floor((low + high) / 2) eliminates half the remaining elements (O(log n) time, O(1) space), stopping when found or when low > high. Try applying this to find ${activeCase.target} in [${activeCase.array.join(', ')}]!`,
      action: 'CLARIFY_OR_HINT1',
      evidence_for_label: '',
      next_step: '',
    };
  }

  // CLARIFY_OR_HINT1
  if (
    findings.isMissingEssentialInfo &&
    !params.state.clarificationUsed &&
    params.state.turnsUsed === 0
  ) {
    return {
      classification: 'MISSING_INFO',
      misconception: '',
      missing_parts: ['Middle index sequence', 'Low/high bound updates'],
      tutor_message:
        'Could you walk through which indices you check step by step, including how you update your search bounds?',
      action: 'CLARIFY_OR_HINT1',
      evidence_for_label: '',
      next_step: '',
    };
  }

  const maxIdx = Math.max(0, activeCase.array.length - 1);
  return {
    classification: findings.showsLinearScan ? 'INCORRECT' : 'PARTIAL',
    misconception:
      findings.detectedGaps[0] ?? 'Missing initial binary search midpoint calculation.',
    missing_parts: findings.detectedGaps,
    tutor_message:
      activeCase.array.length === 0
        ? `Notice the array is empty, so low = 0 and high = -1 from the start. What does the termination condition low <= high tell us for target ${activeCase.target}?`
        : `Start with low = 0 and high = ${maxIdx}. What is the first middle index using Math.floor((low + high) / 2), and how does that element compare to ${activeCase.target}?`,
    action: 'CLARIFY_OR_HINT1',
    evidence_for_label: '',
    next_step: '',
  };
}
