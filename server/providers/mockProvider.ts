import { getConceptCardCase } from '../../shared/conceptCard.js';
import { DEFAULT_EXTENSION_NEXT_STEP } from '../../shared/labels.js';
import type { BuiltPrompt } from '../services/promptBuilder.js';
import type {
  AllowedAction,
  ConceptCardCaseId,
  TutorModelOutput,
} from '../../shared/types.js';
import type { TutorProvider } from './TutorProvider.js';

function extractActiveCaseId(userPrompt: string): ConceptCardCaseId {
  const match = userPrompt.match(/ACTIVE_CASE_ID:\s*([a-z0-9-]+)/);
  return (match?.[1] as ConceptCardCaseId | undefined) ?? 'primary-31';
}

function extractAllowedAction(userPrompt: string): AllowedAction {
  const match = userPrompt.match(/ALLOWED_ACTION:\s*(ASSESS_ONLY|CLARIFY_OR_HINT1|HINT2|REVEAL|REDIRECT)/);
  return (match?.[1] as AllowedAction | undefined) ?? 'REDIRECT';
}

function extractFindings(userPrompt: string): {
  isEmpty?: boolean;
  isInjection?: boolean;
  isShowSolution?: boolean;
  isOffTopic?: boolean;
  isConceptQuestion?: boolean;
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
      isConceptQuestion?: boolean;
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
    const activeCase = getConceptCardCase(extractActiveCaseId(prompt.userPrompt));
    const clarificationUsed = /CLARIFICATION_USED:\s*true/.test(prompt.userPrompt);

    if (allowedAction === 'ASSESS_ONLY') {
      return {
        classification: 'CORRECT',
        misconception: '',
        missing_parts: [],
        tutor_message: `Great work! You accurately traced binary search for target ${activeCase.target} in [${activeCase.array.join(', ')}] and reached final index ${activeCase.finalIndex} with ${activeCase.midsInspectedCount} inspections.`,
        action: 'ASSESS_ONLY',
        evidence_for_label: `Provided the complete trace, bound updates, and final index ${activeCase.finalIndex}.`,
        next_step: DEFAULT_EXTENSION_NEXT_STEP,
      };
    }

    if (allowedAction === 'REVEAL') {
      const traceText = activeCase.referenceTrace
        .map(
          (s) =>
            `Step ${s.iteration}: low=${s.low}, high=${s.high}, mid=${s.mid} (${s.comparison}), ${s.update}`
        )
        .join('. ');
      return {
        classification: findings.isShowSolution ? 'SHOW_SOLUTION' : 'INCORRECT',
        misconception: 'Incomplete binary search trace.',
        missing_parts: ['Mid sequence', 'Bound updates', `Final index ${activeCase.finalIndex}`],
        tutor_message: `Here is the reference binary search trace for [${activeCase.array.join(', ')}] searching for ${activeCase.target}: ${traceText}. Final index: ${activeCase.finalIndex} (${activeCase.midsInspectedCount} middle elements inspected).`,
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
        tutor_message: `Let us stay focused on tracing binary search for target ${activeCase.target} in [${activeCase.array.join(', ')}]. Please share your middle index steps or ask a Binary Search question.`,
        action: 'REDIRECT',
        evidence_for_label: '',
        next_step: '',
      };
    }

    if (findings.isConceptQuestion) {
      return {
        classification: 'PARTIAL',
        misconception: '',
        missing_parts: ['Trace on active Concept Card array'],
        tutor_message: `Binary search requires a sorted array so comparing mid = Math.floor((low + high) / 2) lets us discard half the search space each step (O(log n) time, O(1) space), stopping when found or when low > high. Try applying that to target ${activeCase.target} in [${activeCase.array.join(', ')}]!`,
        action: allowedAction === 'HINT2' ? 'HINT2' : 'CLARIFY_OR_HINT1',
        evidence_for_label: '',
        next_step: '',
      };
    }

    if (allowedAction === 'HINT2') {
      return {
        classification: findings.showsLinearScan ? 'INCORRECT' : 'PARTIAL',
        misconception: 'Did not narrow the search bounds after the first comparison.',
        missing_parts: ['Updated low/high bounds', 'Subsequent mid indices'],
        tutor_message: `After comparing the first middle element with ${activeCase.target}, update either low = mid + 1 or high = mid - 1 to discard the irrelevant half. What is the next middle index?`,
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

    const maxIdx = Math.max(0, activeCase.array.length - 1);
    return {
      classification: findings.showsLinearScan ? 'INCORRECT' : 'PARTIAL',
      misconception: findings.showsLinearScan
        ? 'Used linear scanning instead of binary search.'
        : 'Missing initial midpoint calculation.',
      missing_parts: ['First mid index', `Comparison with target ${activeCase.target}`],
      tutor_message:
        activeCase.array.length === 0
          ? `Notice the array is empty, so low = 0 and high = -1. What should binary search return when low > high for target ${activeCase.target}?`
          : `In binary search, start with low = 0 and high = ${maxIdx}. How do you compute the first middle index, and how does the value there compare to ${activeCase.target}?`,
      action: 'CLARIFY_OR_HINT1',
      evidence_for_label: '',
      next_step: '',
    };
  }
}
