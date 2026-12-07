import { useCallback, useEffect, useState } from 'react';
import type {
  AllowedAction,
  ConceptCardCaseId,
  PublicRunState,
  ReferenceStep,
  SummaryPayload,
} from '@shared/types';
import { ApiClientError, startNewRun, submitTutorTurn } from '@src/services/apiClient';

export interface ChatEntry {
  id: string;
  role: 'learner' | 'tutor';
  text: string;
  turn: number;
  action?: AllowedAction;
}

export interface PendingRetry {
  message: string;
  showSolution: boolean;
}

const INITIAL_PUBLIC_STATE: PublicRunState = {
  caseId: 'primary-31',
  turnsUsed: 0,
  maxTurns: 3,
  hintsGiven: 0,
  maxHints: 2,
  clarificationUsed: false,
  completed: false,
  label: null,
  outcome: 'IN_PROGRESS',
};

export function useRun() {
  const [stateToken, setStateToken] = useState<string | null>(null);
  const [runState, setRunState] = useState<PublicRunState>(INITIAL_PUBLIC_STATE);
  const [messages, setMessages] = useState<ChatEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [fallbackMode, setFallbackMode] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingRetry, setPendingRetry] = useState<PendingRetry | null>(null);
  const [summary, setSummary] = useState<SummaryPayload | null>(null);
  const [solution, setSolution] = useState<readonly ReferenceStep[] | null>(null);

  const initNewRun = useCallback(async (caseId: ConceptCardCaseId = 'primary-31') => {
    setIsLoading(true);
    setErrorMessage(null);
    setPendingRetry(null);
    try {
      const data = await startNewRun(caseId);
      setStateToken(data.stateToken);
      setRunState(data.state);
      setMessages([]);
      setFallbackMode(false);
      setSummary(null);
      setSolution(null);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to initialize tutoring session.';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void initNewRun();
  }, [initNewRun]);

  const sendTurn = useCallback(
    async (message: string, showSolution = false) => {
      if (!stateToken || runState.completed || isLoading) {
        return;
      }

      setIsLoading(true);
      setErrorMessage(null);
      setPendingRetry(null);

      try {
        const data = await submitTutorTurn({
          stateToken,
          message,
          showSolution,
        });

        const learnerText = showSolution && !message.trim() ? 'Show Solution' : message;
        const turnNumber = data.state.turnsUsed;

        setMessages((prev) => [
          ...prev,
          {
            id: `learner-${turnNumber}-${Date.now()}`,
            role: 'learner',
            text: learnerText,
            turn: turnNumber,
          },
          {
            id: `tutor-${turnNumber}-${Date.now()}`,
            role: 'tutor',
            text: data.tutorMessage,
            turn: turnNumber,
            action: data.action,
          },
        ]);

        setStateToken(data.stateToken);
        setRunState(data.state);
        setFallbackMode(data.fallbackMode);
        if (data.summary) {
          setSummary(data.summary);
        }
        if (data.solution) {
          setSolution(data.solution);
        }
      } catch (err) {
        if (err instanceof ApiClientError && err.isNetworkError) {
          setPendingRetry({ message, showSolution });
          setErrorMessage(err.message);
        } else if (err instanceof Error) {
          setErrorMessage(err.message);
        } else {
          setErrorMessage('An unexpected error occurred.');
        }
      } finally {
        setIsLoading(false);
      }
    },
    [stateToken, runState.completed, isLoading]
  );

  const retryLastTurn = useCallback(async () => {
    if (!pendingRetry) return;
    const { message, showSolution } = pendingRetry;
    await sendTurn(message, showSolution);
  }, [pendingRetry, sendTurn]);

  return {
    runState,
    messages,
    isLoading,
    fallbackMode,
    errorMessage,
    canRetry: pendingRetry !== null,
    summary,
    solution,
    hasToken: stateToken !== null,
    sendTurn,
    retryLastTurn,
    startNewRun: initNewRun,
  };
}
