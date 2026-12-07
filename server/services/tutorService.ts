import { getConceptCardCase } from '../../shared/conceptCard.js';
import { DEFAULT_EXTENSION_NEXT_STEP } from '../../shared/labels.js';
import {
  applyTurnTransition,
  computeAllowedAction,
  isModelActionValid,
  toPublicRunState,
  type TurnStepKind,
} from '../../shared/rules.js';
import type {
  AllowedAction,
  RunState,
  TutorApiResponse,
  TutorModelOutput,
} from '../../shared/types.js';
import type { TutorProvider } from '../providers/TutorProvider.js';
import { sanitizeLearnerMessage } from '../utils/sanitize.js';
import { analyzeLearnerAnswer, type AnswerCheckFindings } from './answerChecker.js';
import { buildFallbackResponse } from './fallbackTutor.js';
import { checkForLeakage } from './leakGuard.js';
import { buildTutorPrompt } from './promptBuilder.js';
import { signStateToken, verifyStateToken } from './stateTokenService.js';

export class RunCompletedError extends Error {
  constructor() {
    super('This tutoring run is already complete. Start a new run to continue.');
    this.name = 'RunCompletedError';
  }
}

function inferStepKind(
  effectiveAction: AllowedAction,
  output: TutorModelOutput,
  state: RunState,
  isMissingEssentialInfo: boolean
): TurnStepKind {
  if (effectiveAction === 'ASSESS_ONLY') return 'ASSESS_ONLY';
  if (effectiveAction === 'REDIRECT') return 'REDIRECT';
  if (effectiveAction === 'REVEAL') return 'REVEAL';
  if (effectiveAction === 'HINT2') return 'HINT2';

  // CLARIFY_OR_HINT1
  if (
    output.classification === 'MISSING_INFO' &&
    isMissingEssentialInfo &&
    !state.clarificationUsed &&
    state.turnsUsed === 0 &&
    state.hintsGiven === 0
  ) {
    return 'CLARIFY';
  }
  return 'HINT1';
}

export interface ProcessTutorTurnInput {
  stateToken: string;
  rawMessage: string;
  showSolution: boolean;
  signingSecret: string;
  provider: TutorProvider;
}

export interface ProcessTutorTurnResult {
  response: TutorApiResponse;
  classification: string;
  providerStatus: string;
}

export async function processTutorTurn(
  input: ProcessTutorTurnInput
): Promise<ProcessTutorTurnResult> {
  const state = verifyStateToken(input.stateToken, input.signingSecret);
  if (state.completed) {
    throw new RunCompletedError();
  }

  const activeCase = getConceptCardCase(state.caseId);
  const sanitizedMessage = sanitizeLearnerMessage(input.rawMessage);
  const findings: AnswerCheckFindings = analyzeLearnerAnswer(
    sanitizedMessage,
    input.showSolution,
    activeCase.id
  );

  const isOffTopicOrInvalid = findings.isEmpty || findings.isInjection || findings.isOffTopic;
  const allowedAction = computeAllowedAction({
    state,
    isCorrect: findings.isLikelyCorrect,
    isOffTopicOrInvalid,
    isShowSolution: findings.isShowSolution,
  });

  let modelOutput: TutorModelOutput | null = null;
  let fallbackMode = false;
  let providerStatus = 'ok';

  try {
    const prompt1 = buildTutorPrompt({
      state,
      allowedAction,
      learnerMessage: sanitizedMessage,
      findings,
    });
    const candidate1 = await input.provider.generate(prompt1);
    const stepKind1 = inferStepKind(
      candidate1.action,
      candidate1,
      state,
      findings.isMissingEssentialInfo
    );
    const actionValid1 = isModelActionValid({
      state,
      allowedAction,
      modelAction: candidate1.action,
      stepKind: stepKind1,
    });
    const leak1 = checkForLeakage(candidate1.tutor_message, candidate1.action, state);

    if (actionValid1 && !leak1.leaked) {
      modelOutput = candidate1;
    } else {
      const violationReason = !actionValid1
        ? `Expected action ${allowedAction} (valid for current state), got ${candidate1.action}`
        : `Leakage detected: ${leak1.reason ?? 'rule violation'}`;
      providerStatus = 'regenerated';

      const prompt2 = buildTutorPrompt({
        state,
        allowedAction,
        learnerMessage: sanitizedMessage,
        findings,
        violationFeedback: violationReason,
      });
      const candidate2 = await input.provider.generate(prompt2);
      const stepKind2 = inferStepKind(
        candidate2.action,
        candidate2,
        state,
        findings.isMissingEssentialInfo
      );
      const actionValid2 = isModelActionValid({
        state,
        allowedAction,
        modelAction: candidate2.action,
        stepKind: stepKind2,
      });
      const leak2 = checkForLeakage(candidate2.tutor_message, candidate2.action, state);

      if (actionValid2 && !leak2.leaked) {
        modelOutput = candidate2;
      } else {
        providerStatus = 'safe_redirect';
        // Safe redirect or reveal fallback without marking AI unavailable if it's a rule violation
        const safeAction: AllowedAction = allowedAction === 'REVEAL' ? 'REVEAL' : 'REDIRECT';
        modelOutput = buildFallbackResponse({
          state,
          allowedAction: safeAction,
          findings,
        });
      }
    }
  } catch {
    fallbackMode = true;
    providerStatus = 'error_fallback';
    modelOutput = buildFallbackResponse({
      state,
      allowedAction,
      findings,
    });
  }

  const effectiveAllowedAction = modelOutput.action;
  const finalStepKind = inferStepKind(
    effectiveAllowedAction,
    modelOutput,
    state,
    findings.isMissingEssentialInfo
  );
  const nextState = applyTurnTransition({
    state,
    stepKind: finalStepKind,
    learnerMessage: sanitizedMessage,
    ...(finalStepKind === 'HINT1' || finalStepKind === 'HINT2'
      ? { hintText: modelOutput.tutor_message }
      : {}),
  });

  const nextToken = signStateToken(nextState, input.signingSecret);
  const publicState = toPublicRunState(nextState);

  const response: TutorApiResponse = {
    stateToken: nextToken,
    state: publicState,
    tutorMessage: modelOutput.tutor_message,
    action: effectiveAllowedAction,
    fallbackMode,
    ...(nextState.completed && nextState.label
      ? {
          summary: {
            label: nextState.label,
            reason:
              modelOutput.evidence_for_label.trim() ||
              (nextState.outcome === 'SOLVED'
                ? 'Correctly traced the binary search steps and final index.'
                : 'Reviewed the worked binary search solution.'),
            nextStep: modelOutput.next_step.trim() || DEFAULT_EXTENSION_NEXT_STEP,
          },
        }
      : {}),
    ...(nextState.outcome === 'REVEALED' ? { solution: activeCase.referenceTrace } : {}),
  };

  return {
    response,
    classification: modelOutput.classification,
    providerStatus,
  };
}
