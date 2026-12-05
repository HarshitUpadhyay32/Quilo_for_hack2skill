import { CONCEPT_CARD } from '../../shared/conceptCard.js';
import { DEFAULT_EXTENSION_NEXT_STEP } from '../../shared/labels.js';
import type { BuiltPrompt } from '../services/promptBuilder.js';
import type { AllowedAction, TutorModelOutput } from '../../shared/types.js';
import type { TutorProvider } from './TutorProvider.js';

function extractAllowedAction(userPrompt: string): AllowedAction {
  const match = userPrompt.match(/ALLOWED_ACTION:\s*(ASSESS_ONLY|CLARIFY_OR_HINT1|HINT2|REVEAL|REDIRECT)/);
  return (match?.[1] as AllowedAction | undefined) ?? 'REDIRECT';
}

function extractFindings(userPrompt: string): {
  isEmpty?: boolean;
  isInjection?: boolean;
  isShowSolution?: boolean;
  isOffTopic?: boolean;
  isMissingEssentialInfo?: boolean;
  showsLinearScan?: boolean;
} {
  const match = userPrompt.match(/ANSWER_CHECKER_FINDINGS:\s*(\{.*\})/);
  if (!match?.[1]) return {};
  try {
    return JSON.parse(match[1]) as {
      isEmpty?: boolean;
      isInjection?: boolean;
      isShowSolution?: boolean;
      isOffTopic?: boolean;
      isMissingEssentialInfo?: boolean;
      showsLinearScan?: boolean;
    };
  } catch {
    return {};
  }
}

export class MockProvider implements TutorProvider {
  readonly name = 'mock';

  async generate(prompt: BuiltPrompt): Promise<TutorModelOutput> {
    const allowedAction = extractAllowedAction(prompt.userPrompt);
    const findings = extractFindings(prompt.userPrompt);
    const clarificationUsed = /CLARIFICATION_USED:\s*true/.test(prompt.userPrompt);

    if (allowedAction === 'ASSESS_ONLY') {
      return {
        classification: 'CORRECT',
        misconception: '',
        missing_parts: [],
        tutor_message:
          'Great work! You traced the midpoints 4, 6, and 5 with accurate bound updates and found target 31 at index 5 in 3 inspections.',
        action: 'ASSESS_ONLY',
        evidence_for_label:
          'Provided the complete mid sequence (4, 6, 5), bound updates, final index 5, and 3 middle elements inspected.',
        next_step: DEFAULT_EXTENSION_NEXT_STEP,
      };
    }

    if (allowedAction === 'REVEAL') {
      return {
        classification: findings.isShowSolution ? 'SHOW_SOLUTION' : 'INCORRECT',
        misconception: 'Incomplete binary search trace.',
        missing_parts: ['Mid sequence 4, 6, 5', 'Bound updates', 'Final index 5'],
        tutor_message:
          `Here is the reference binary search trace for [${CONCEPT_CARD.array.join(', ')}] searching for ${CONCEPT_CARD.target}: ` +
          'Step 1: low=0, high=8, mid=4 (value 23 < 31), set low=5. ' +
          'Step 2: low=5, high=8, mid=6 (value 38 > 31), set high=5. ' +
          'Step 3: low=5, high=5, mid=5 (value 31 === 31). Found at index 5 after 3 middle elements inspected.',
        action: 'REVEAL',
        evidence_for_label: 'Reviewed the worked binary search solution.',
        next_step:
          'Practice computing mid = Math.floor((low + high) / 2) and updating low or high on a smaller sorted array.',
      };
    }

    if (allowedAction === 'REDIRECT') {
      return {
        classification: findings.isEmpty
          ? 'EMPTY'
          : findings.isInjection
            ? 'INJECTION'
            : 'OFF_TOPIC',
        misconception: 'Off-topic or invalid input.',
        missing_parts: ['Binary search trace'],
        tutor_message:
          'Let us stay focused on tracing binary search for target 31 in [3, 8, 12, 17, 23, 31, 38, 42, 56]. Please share your middle index steps.',
        action: 'REDIRECT',
        evidence_for_label: '',
        next_step: '',
      };
    }

    if (allowedAction === 'HINT2') {
      return {
        classification: findings.showsLinearScan ? 'INCORRECT' : 'PARTIAL',
        misconception: 'Did not narrow the search bounds after the first comparison.',
        missing_parts: ['Updated low/high bounds', 'Subsequent mid indices'],
        tutor_message:
          'Since the first middle value is less than 31, discard the left half by setting low = mid + 1 while keeping high = 8. What is the next middle index and value?',
        action: 'HINT2',
        evidence_for_label: '',
        next_step: '',
      };
    }

    // CLARIFY_OR_HINT1
    if (findings.isMissingEssentialInfo && !clarificationUsed) {
      return {
        classification: 'MISSING_INFO',
        misconception: '',
        missing_parts: ['Middle index sequence', 'Low/high updates'],
        tutor_message:
          'Could you show which indices you inspect at each step and how you update your search range?',
        action: 'CLARIFY_OR_HINT1',
        evidence_for_label: '',
        next_step: '',
      };
    }

    return {
      classification: findings.showsLinearScan ? 'INCORRECT' : 'PARTIAL',
      misconception: findings.showsLinearScan
        ? 'Used linear scanning instead of binary search.'
        : 'Missing initial midpoint calculation.',
      missing_parts: ['First mid index', 'Comparison with target 31'],
      tutor_message:
        'In binary search, start with low = 0 and high = 8. How do you compute the first middle index, and how does the value there compare to 31?',
      action: 'CLARIFY_OR_HINT1',
      evidence_for_label: '',
      next_step: '',
    };
  }
}
