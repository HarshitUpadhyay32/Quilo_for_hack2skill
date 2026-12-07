export type UnderstandingLabel =
  | 'Demonstrated Understanding'
  | 'Developing'
  | 'Getting Started';

export type AllowedAction =
  | 'ASSESS_ONLY'
  | 'CLARIFY_OR_HINT1'
  | 'HINT2'
  | 'REVEAL'
  | 'REDIRECT';

export type Classification =
  | 'CORRECT'
  | 'PARTIAL'
  | 'INCORRECT'
  | 'MISSING_INFO'
  | 'OFF_TOPIC'
  | 'INJECTION'
  | 'EMPTY'
  | 'SHOW_SOLUTION';

export type RunOutcome = 'IN_PROGRESS' | 'SOLVED' | 'REVEALED';

export type ConceptCardCaseId =
  | 'primary-31'
  | 'first-element'
  | 'last-element'
  | 'absent-target'
  | 'empty-array'
  | 'single-element';

export interface ConceptCardCase {
  id: ConceptCardCaseId;
  label: string;
  array: readonly number[];
  target: number;
  finalIndex: number;
  midsInspectedCount: number;
  midSequence: readonly number[];
  referenceTrace: readonly ReferenceStep[];
}

export interface RunState {
  runId: string;
  caseId?: ConceptCardCaseId;
  turnsUsed: number;
  hintsGiven: number;
  clarificationUsed: boolean;
  previousHints: string[];
  previousLearnerResponses?: string[];
  completed: boolean;
  label: UnderstandingLabel | null;
  outcome: RunOutcome;
}

export interface PublicRunState {
  caseId: ConceptCardCaseId;
  turnsUsed: number;
  maxTurns: number;
  hintsGiven: number;
  maxHints: number;
  clarificationUsed: boolean;
  completed: boolean;
  label: UnderstandingLabel | null;
  outcome: RunOutcome;
}

export interface ReferenceStep {
  iteration: number;
  low: number;
  high: number;
  mid: number;
  value: number;
  comparison: string;
  update: string;
}

export interface TutorModelOutput {
  classification: Classification;
  misconception: string;
  missing_parts: string[];
  tutor_message: string;
  action: AllowedAction;
  evidence_for_label: string;
  next_step: string;
}

export interface SummaryPayload {
  label: UnderstandingLabel;
  reason: string;
  nextStep: string;
}

export interface NewRunApiResponse {
  stateToken: string;
  state: PublicRunState;
}

export interface TutorApiResponse {
  stateToken: string;
  state: PublicRunState;
  tutorMessage: string;
  action: AllowedAction;
  fallbackMode: boolean;
  summary?: SummaryPayload;
  solution?: readonly ReferenceStep[];
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    requestId: string;
  };
}
