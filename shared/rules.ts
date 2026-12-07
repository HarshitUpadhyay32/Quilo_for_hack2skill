import { assignUnderstandingLabel } from './labels.js';
import type {
  AllowedAction,
  ConceptCardCaseId,
  PublicRunState,
  RunState,
} from './types.js';

export const MAX_TURNS = 3;
export const MAX_HINTS = 2;
export const MAX_CLARIFICATIONS = 1;
export const MAX_MESSAGE_LENGTH = 1000;

export function createInitialRunState(
  runId: string,
  caseId: ConceptCardCaseId = 'primary-31'
): RunState {
  return {
    runId,
    caseId,
    turnsUsed: 0,
    hintsGiven: 0,
    clarificationUsed: false,
    previousHints: [],
    previousLearnerResponses: [],
    completed: false,
    label: null,
    outcome: 'IN_PROGRESS',
  };
}

export function toPublicRunState(state: RunState): PublicRunState {
  return {
    caseId: state.caseId ?? 'primary-31',
    turnsUsed: state.turnsUsed,
    maxTurns: MAX_TURNS,
    hintsGiven: state.hintsGiven,
    maxHints: MAX_HINTS,
    clarificationUsed: state.clarificationUsed,
    completed: state.completed,
    label: state.label,
    outcome: state.outcome,
  };
}

export interface ComputeAllowedActionInput {
  state: RunState;
  isCorrect: boolean;
  isOffTopicOrInvalid: boolean;
  isShowSolution: boolean;
}

export function computeAllowedAction(input: ComputeAllowedActionInput): AllowedAction {
  const { state, isCorrect, isOffTopicOrInvalid, isShowSolution } = input;
  const nextTurn = state.turnsUsed + 1;

  if (isShowSolution) {
    return 'REVEAL';
  }

  if (isOffTopicOrInvalid) {
    return nextTurn >= MAX_TURNS ? 'REVEAL' : 'REDIRECT';
  }

  if (isCorrect) {
    return 'ASSESS_ONLY';
  }

  if (nextTurn >= MAX_TURNS) {
    return 'REVEAL';
  }

  if (nextTurn === 1) {
    return 'CLARIFY_OR_HINT1';
  }

  // Turn 2: if a clarification was used on Turn 1, only Hint 1 may be given in the whole run.
  if (state.clarificationUsed || state.hintsGiven === 0) {
    return 'CLARIFY_OR_HINT1';
  }

  return 'HINT2';
}

export type TurnStepKind = 'ASSESS_ONLY' | 'CLARIFY' | 'HINT1' | 'HINT2' | 'REVEAL' | 'REDIRECT';

export function isModelActionValid(params: {
  state: RunState;
  allowedAction: AllowedAction;
  modelAction: AllowedAction;
  stepKind: TurnStepKind;
}): boolean {
  const { state, allowedAction, modelAction, stepKind } = params;
  const nextTurn = state.turnsUsed + 1;

  if (allowedAction === 'ASSESS_ONLY') {
    return modelAction === 'ASSESS_ONLY' && stepKind === 'ASSESS_ONLY';
  }
  if (allowedAction === 'REDIRECT') {
    return modelAction === 'REDIRECT' && stepKind === 'REDIRECT';
  }
  if (allowedAction === 'REVEAL') {
    if (modelAction === 'ASSESS_ONLY' && stepKind === 'ASSESS_ONLY') {
      return true;
    }
    return modelAction === 'REVEAL' && stepKind === 'REVEAL';
  }
  if (allowedAction === 'CLARIFY_OR_HINT1') {
    if (modelAction === 'ASSESS_ONLY' && stepKind === 'ASSESS_ONLY') {
      return true;
    }
    if (modelAction !== 'CLARIFY_OR_HINT1') return false;
    if (stepKind === 'CLARIFY') {
      return nextTurn === 1 && !state.clarificationUsed && state.hintsGiven === 0;
    }
    if (stepKind === 'HINT1') {
      return state.hintsGiven === 0;
    }
    return false;
  }
  if (allowedAction === 'HINT2') {
    if (modelAction === 'ASSESS_ONLY' && stepKind === 'ASSESS_ONLY') {
      return true;
    }
    return (
      modelAction === 'HINT2' &&
      stepKind === 'HINT2' &&
      !state.clarificationUsed &&
      state.hintsGiven === 1 &&
      state.hintsGiven < MAX_HINTS
    );
  }
  return false;
}

export function applyTurnTransition(params: {
  state: RunState;
  stepKind: TurnStepKind;
  hintText?: string;
  learnerMessage?: string;
}): RunState {
  const { state, stepKind, hintText, learnerMessage } = params;
  const turnsUsed = state.turnsUsed + 1;
  const existingResponses = state.previousLearnerResponses ?? [];
  const previousLearnerResponses =
    learnerMessage !== undefined
      ? [...existingResponses, learnerMessage.trim().slice(0, 300)]
      : existingResponses;

  if (stepKind === 'ASSESS_ONLY') {
    return {
      ...state,
      turnsUsed,
      previousLearnerResponses,
      completed: true,
      outcome: 'SOLVED',
      label: assignUnderstandingLabel({
        solved: true,
        hintsGiven: state.hintsGiven,
        revealed: false,
      }),
    };
  }

  if (stepKind === 'REVEAL') {
    return {
      ...state,
      turnsUsed,
      previousLearnerResponses,
      completed: true,
      outcome: 'REVEALED',
      label: assignUnderstandingLabel({
        solved: false,
        hintsGiven: state.hintsGiven,
        revealed: true,
      }),
    };
  }

  if (stepKind === 'CLARIFY') {
    return {
      ...state,
      turnsUsed,
      previousLearnerResponses,
      clarificationUsed: true,
      completed: turnsUsed >= MAX_TURNS,
    };
  }

  if (stepKind === 'HINT1' || stepKind === 'HINT2') {
    const hintsGiven = Math.min(MAX_HINTS, state.hintsGiven + 1);
    const previousHints =
      hintText && hintText.trim().length > 0
        ? [...state.previousHints, hintText.trim()]
        : state.previousHints;
    return {
      ...state,
      turnsUsed,
      previousLearnerResponses,
      hintsGiven,
      previousHints,
      completed: turnsUsed >= MAX_TURNS,
    };
  }

  // REDIRECT
  return {
    ...state,
    turnsUsed,
    previousLearnerResponses,
    completed: turnsUsed >= MAX_TURNS,
  };
}
