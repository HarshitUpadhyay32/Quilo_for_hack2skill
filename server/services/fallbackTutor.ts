import { CONCEPT_CARD } from '../../shared/conceptCard.js';
import { DEFAULT_EXTENSION_NEXT_STEP } from '../../shared/labels.js';
import type { AllowedAction, RunState, TutorModelOutput } from '../../shared/types.js';
import type { AnswerCheckFindings } from './answerChecker.js';

export function buildFallbackResponse(params: {
  state: RunState;
  allowedAction: AllowedAction;
  findings: AnswerCheckFindings;
}): TutorModelOutput {
  const { allowedAction, findings } = params;

  if (allowedAction === 'ASSESS_ONLY') {
    return {
      classification: 'CORRECT',
      misconception: '',
      missing_parts: [],
      tutor_message:
        'Well done! You accurately traced the binary search midpoints (4, 6, 5), bound updates, and found target 31 at index 5 in 3 inspections.',
      action: 'ASSESS_ONLY',
      evidence_for_label:
        'Correctly identified the mid sequence (4, 6, 5), bound updates, final index 5, and 3 middle elements inspected.',
      next_step: DEFAULT_EXTENSION_NEXT_STEP,
    };
  }

  if (allowedAction === 'REVEAL') {
    return {
      classification: findings.isShowSolution ? 'SHOW_SOLUTION' : 'INCORRECT',
      misconception: findings.detectedGaps[0] ?? 'Did not complete the full binary search trace.',
      missing_parts: findings.detectedGaps,
      tutor_message:
        `Here is the reference trace for [${CONCEPT_CARD.array.join(', ')}] with target ${CONCEPT_CARD.target}: ` +
        '1) low=0, high=8 -> mid=4 (value 23 < 31), set low=5. ' +
        '2) low=5, high=8 -> mid=6 (value 38 > 31), set high=5. ' +
        '3) low=5, high=5 -> mid=5 (value 31 === 31). Found at index 5 after inspecting 3 middle elements.',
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
      misconception: 'Input did not address the binary search trace.',
      missing_parts: ['Binary search trace on the Concept Card array'],
      tutor_message:
        'Let us stay focused on tracing binary search for target 31 in [3, 8, 12, 17, 23, 31, 38, 42, 56]. Please share your middle index steps and final index.',
      action: 'REDIRECT',
      evidence_for_label: '',
      next_step: '',
    };
  }

  if (allowedAction === 'HINT2') {
    return {
      classification: findings.showsLinearScan ? 'INCORRECT' : 'PARTIAL',
      misconception: findings.detectedGaps[0] ?? 'Incomplete bound narrowing after the first comparison.',
      missing_parts: findings.detectedGaps,
      tutor_message:
        'After checking the first middle element and seeing it is smaller than 31, update low to mid + 1 and keep high at 8. What is the next middle index, and how does its value compare to 31?',
      action: 'HINT2',
      evidence_for_label: '',
      next_step: '',
    };
  }

  // CLARIFY_OR_HINT1
  if (findings.isMissingEssentialInfo && !params.state.clarificationUsed && params.state.turnsUsed === 0) {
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

  return {
    classification: findings.showsLinearScan ? 'INCORRECT' : 'PARTIAL',
    misconception: findings.detectedGaps[0] ?? 'Missing initial binary search midpoint calculation.',
    missing_parts: findings.detectedGaps,
    tutor_message:
      'Instead of checking elements one by one, start with low = 0 and high = 8. What is the first middle index using Math.floor((low + high) / 2), and how does that element compare to 31?',
    action: 'CLARIFY_OR_HINT1',
    evidence_for_label: '',
    next_step: '',
  };
}
