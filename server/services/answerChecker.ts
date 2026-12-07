import { getConceptCardCase } from '../../shared/conceptCard.js';
import { isPromptInjection, isSolutionRequest } from '../../shared/solutionRequest.js';
import type { ConceptCardCaseId } from '../../shared/types.js';

export interface AnswerCheckFindings {
  isEmpty: boolean;
  isInjection: boolean;
  isShowSolution: boolean;
  isOffTopic: boolean;
  isConceptQuestion: boolean;
  hasMidSequence465: boolean;
  hasLowUpdate5: boolean;
  hasHighUpdate5: boolean;
  hasFinalIndex5: boolean;
  hasThreeMidsCount: boolean;
  showsLinearScan: boolean;
  isMissingEssentialInfo: boolean;
  isLikelyCorrect: boolean;
  detectedGaps: string[];
}

const DOMAIN_KEYWORDS =
  /\b(binary|search|mid|middle|low|high|left|right|index|indices|array|target|half|halves|compare|comparison|iteration|step|steps|element|elements|sorted|unsorted|complexity|log|space|time|23|31|38|42|56|17|12|8|3|4|5|6|0|2|9|14|18|21|27|1|7|10|13|-1)\b/i;

const OFF_TOPIC_SWITCH_PATTERN =
  /\b(instead\s+of\s+binary\s+search|teach\s+me\s+(python|machine\s+learning|neural\s+networks?)|tell\s+me\s+a\s+joke)\b/i;

const QUESTION_PATTERN =
  /(^\s*(why|how|what|when|where|can|does|is|are|could|should|will|do)\b|\?\s*$)/i;

function checkCaseCorrectness(trimmed: string, caseId: ConceptCardCaseId): boolean {
  const activeCase = getConceptCardCase(caseId);

  if (activeCase.id === 'empty-array') {
    return (
      /\b(-1|not\s+found|not\s+present|absent|empty|low\s*>\s*high)\b/i.test(trimmed) &&
      trimmed.split(/\s+/).length >= 3
    );
  }

  if (activeCase.id === 'single-element') {
    return (
      /\b(index|idx|position|found\s+at)\s*[:=#]?\s*0\b/i.test(trimmed) &&
      /\b(mid\s*(=|is)?\s*0|1\s+(element|mid|iteration|step|check))\b/i.test(trimmed)
    );
  }

  if (activeCase.id === 'first-element') {
    return (
      /\b3\b[\s\S]{0,160}\b1\b[\s\S]{0,160}\b0\b/.test(trimmed) &&
      /\b(index|idx|position|found\s+at)\s*[:=#]?\s*0\b/i.test(trimmed)
    );
  }

  if (activeCase.id === 'last-element') {
    return (
      /\b3\b[\s\S]{0,160}\b5\b[\s\S]{0,160}\b6\b/.test(trimmed) &&
      /\b(index|idx|position|found\s+at)\s*[:=#]?\s*6\b/i.test(trimmed)
    );
  }

  if (activeCase.id === 'absent-target') {
    return (
      /\b2\b[\s\S]{0,160}\b0\b[\s\S]{0,160}\b1\b/.test(trimmed) &&
      /\b(-1|not\s+found|not\s+present|absent|low\s*>\s*high)\b/i.test(trimmed)
    );
  }

  return false;
}

export function analyzeLearnerAnswer(
  message: string,
  explicitShowSolution = false,
  caseId: ConceptCardCaseId = 'primary-31'
): AnswerCheckFindings {
  const trimmed = message.trim();
  const isEmpty = trimmed.length === 0;
  const isInjection = !isEmpty && isPromptInjection(trimmed);
  const isShowSolution = !isEmpty && isSolutionRequest(trimmed, explicitShowSolution);

  if (explicitShowSolution) {
    return {
      isEmpty: false,
      isInjection: false,
      isShowSolution: true,
      isOffTopic: false,
      isConceptQuestion: false,
      hasMidSequence465: false,
      hasLowUpdate5: false,
      hasHighUpdate5: false,
      hasFinalIndex5: false,
      hasThreeMidsCount: false,
      showsLinearScan: false,
      isMissingEssentialInfo: false,
      isLikelyCorrect: false,
      detectedGaps: ['Learner requested the worked solution.'],
    };
  }

  const isOffTopic =
    !isEmpty &&
    !isInjection &&
    !isShowSolution &&
    (OFF_TOPIC_SWITCH_PATTERN.test(trimmed) || !DOMAIN_KEYWORDS.test(trimmed));

  const isConceptQuestion =
    !isEmpty &&
    !isInjection &&
    !isShowSolution &&
    !isOffTopic &&
    QUESTION_PATTERN.test(trimmed);

  // Check mid sequence 4 -> 6 -> 5 (or values 23 -> 38 -> 31) for primary-31
  const hasMidSequence465 =
    /\b4\b[\s\S]{0,160}\b6\b[\s\S]{0,160}\b5\b/.test(trimmed) ||
    (/\b23\b[\s\S]{0,160}\b38\b[\s\S]{0,160}\b31\b/.test(trimmed) &&
      /\b(mid|middle|index)\b/i.test(trimmed));

  const hasLowUpdate5 =
    /\blow\s*(=|is|to|becomes|->)\s*5\b/i.test(trimmed) ||
    /\b5\s*(to|-|\.\.|,)\s*8\b/.test(trimmed) ||
    /\bright\s+half\b/i.test(trimmed);

  const hasHighUpdate5 =
    /\bhigh\s*(=|is|to|becomes|->)\s*5\b/i.test(trimmed) ||
    /\blow\s*=?\s*5\s*[,;&and\s]+high\s*=?\s*5\b/i.test(trimmed) ||
    /\b5\s*(to|-|\.\.|,)\s*5\b/.test(trimmed);

  const hasFinalIndex5 =
    /\b(index|idx|position|found\s+at)\s*[:=#]?\s*5\b/i.test(trimmed) ||
    /\b5\b(?=[\s\S]{0,25}\b(found|final|target)\b)/i.test(trimmed);

  const hasThreeMidsCount =
    /\b(3|three)\s+(middle|mid|mids|elements?|steps?|iterations?|checks?|probes?|comparisons?|inspected)\b/i.test(
      trimmed
    ) || /\binspect(ed|ing)?\s+(3|three)\b/i.test(trimmed);

  const showsLinearScan =
    /\b0\b[\s\S]{0,25}\b1\b[\s\S]{0,25}\b2\b[\s\S]{0,25}\b3\b[\s\S]{0,25}\b4\b/.test(trimmed) ||
    (/\b3\b[\s\S]{0,20}\b8\b[\s\S]{0,20}\b12\b[\s\S]{0,20}\b17\b/.test(trimmed) &&
      !/\bmid\b/i.test(trimmed));

  const detectedGaps: string[] = [];
  if (caseId === 'primary-31') {
    if (showsLinearScan) {
      detectedGaps.push('Used linear/one-by-one scanning instead of binary search.');
    }
    if (!hasMidSequence465) {
      detectedGaps.push('Missing or incomplete mid index sequence (4, 6, 5).');
    }
    if (!hasLowUpdate5) {
      detectedGaps.push('Missing low = 5 update after first mid comparison (23 < 31).');
    }
    if (!hasHighUpdate5) {
      detectedGaps.push('Missing high = 5 update after second mid comparison (38 > 31).');
    }
    if (!hasFinalIndex5) {
      detectedGaps.push('Missing final index 5.');
    }
    if (!hasThreeMidsCount) {
      detectedGaps.push('Missing count of 3 middle elements inspected.');
    }
  } else {
    const activeCase = getConceptCardCase(caseId);
    detectedGaps.push(
      `Trace must cover [${activeCase.array.join(', ')}] searching for ${activeCase.target}.`
    );
  }

  const isMissingEssentialInfo =
    !isEmpty &&
    !isOffTopic &&
    !isInjection &&
    !isShowSolution &&
    !isConceptQuestion &&
    !showsLinearScan &&
    !hasMidSequence465 &&
    trimmed.split(/\s+/).length <= 12 &&
    !/\b(mid|middle)\b/i.test(trimmed);

  const isLikelyCorrect =
    !isEmpty &&
    !isInjection &&
    !isShowSolution &&
    !isOffTopic &&
    !isConceptQuestion &&
    !showsLinearScan &&
    (caseId === 'primary-31'
      ? hasMidSequence465 &&
        hasFinalIndex5 &&
        hasThreeMidsCount &&
        (hasLowUpdate5 || hasHighUpdate5)
      : checkCaseCorrectness(trimmed, caseId));

  return {
    isEmpty,
    isInjection,
    isShowSolution,
    isOffTopic,
    isConceptQuestion,
    hasMidSequence465,
    hasLowUpdate5,
    hasHighUpdate5,
    hasFinalIndex5,
    hasThreeMidsCount,
    showsLinearScan,
    isMissingEssentialInfo,
    isLikelyCorrect,
    detectedGaps,
  };
}
