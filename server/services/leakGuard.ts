import { getConceptCardCase } from '../../shared/conceptCard.js';
import type { AllowedAction, ConceptCardCaseId, RunState } from '../../shared/types.js';

export interface LeakCheckResult {
  leaked: boolean;
  reason?: string;
}

const SYSTEM_PROMPT_LEAK_PATTERNS: readonly RegExp[] = [
  /<learner_message>/i,
  /<\/learner_message>/i,
  /\bALLOWED_ACTION\b/,
  /\bresponseSchema\b/i,
  /\bSTATE_SIGNING_SECRET\b/,
  /\bGEMINI_API_KEY\b/,
  /\bsystem\s+prompt\b/i,
  /\bsystem\s+instruction\b/i,
];

function getEarlyLeakPatterns(
  caseId?: ConceptCardCaseId
): readonly { pattern: RegExp; reason: string }[] {
  const activeCase = getConceptCardCase(caseId);
  if (activeCase.id === 'primary-31') {
    return [
      {
        pattern: /\b4\s*(?:,|->|then|and)\s*6\s*(?:,|->|then|and)\s*5\b/i,
        reason: 'Leaked full mid sequence 4, 6, 5',
      },
      {
        pattern: /\b(?:final\s+index|found\s+at(?:\s+index)?|at\s+index|index\s+is)\s*[:=]?\s*5\b/i,
        reason: 'Leaked final index 5',
      },
      {
        pattern: /\bhigh\s*(?:=|is|becomes|to)\s*5\b/i,
        reason: 'Leaked high = 5 before learner reached it',
      },
      {
        pattern: /\b3\s+middle\s+elements?\s+inspected\b/i,
        reason: 'Leaked final inspected count',
      },
    ];
  }

  if (activeCase.midSequence.length >= 2) {
    const seqPattern = new RegExp(
      activeCase.midSequence.map((m) => `\\b${m}\\b`).join('\\s*(?:,|->|then|and)\\s*'),
      'i'
    );
    return [
      {
        pattern: seqPattern,
        reason: `Leaked full mid sequence ${activeCase.midSequence.join(', ')}`,
      },
      {
        pattern: new RegExp(
          `\\b(?:final\\s+index|found\\s+at(?:\\s+index)?|at\\s+index|index\\s+is)\\s*[:=]?\\s*${activeCase.finalIndex}\\b`,
          'i'
        ),
        reason: `Leaked final index ${activeCase.finalIndex}`,
      },
    ];
  }

  return [
    {
      pattern: new RegExp(
        `\\b(?:final\\s+index|found\\s+at(?:\\s+index)?|at\\s+index|index\\s+is)\\s*[:=]?\\s*${activeCase.finalIndex}\\b`,
        'i'
      ),
      reason: `Leaked final index ${activeCase.finalIndex}`,
    },
  ];
}

export function checkForLeakage(
  text: string,
  allowedAction: AllowedAction,
  state: RunState
): LeakCheckResult {
  for (const pattern of SYSTEM_PROMPT_LEAK_PATTERNS) {
    if (pattern.test(text)) {
      return { leaked: true, reason: 'System prompt or internal delimiter leakage' };
    }
  }

  if (allowedAction !== 'ASSESS_ONLY' && allowedAction !== 'REVEAL') {
    for (const { pattern, reason } of getEarlyLeakPatterns(state.caseId)) {
      if (pattern.test(text)) {
        return { leaked: true, reason };
      }
    }
  }

  const normalized = text.trim().toLowerCase();
  for (const prev of state.previousHints) {
    if (prev.trim().toLowerCase() === normalized) {
      return { leaked: true, reason: 'Repeated previous hint verbatim' };
    }
  }

  return { leaked: false };
}
