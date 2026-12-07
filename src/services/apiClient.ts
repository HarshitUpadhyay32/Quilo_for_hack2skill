import type {
  ApiErrorBody,
  ConceptCardCaseId,
  NewRunApiResponse,
  TutorApiResponse,
} from '@shared/types';

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly isNetworkError: boolean;

  constructor(message: string, status: number, code: string, isNetworkError = false) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.isNetworkError = isNetworkError;
  }
}

async function parseErrorResponse(res: Response): Promise<ApiClientError> {
  try {
    const body = (await res.json()) as Partial<ApiErrorBody>;
    const message = body.error?.message ?? `Request failed (${res.status})`;
    const code = body.error?.code ?? 'API_ERROR';
    return new ApiClientError(message, res.status, code, false);
  } catch {
    return new ApiClientError(`Request failed (${res.status})`, res.status, 'API_ERROR', false);
  }
}

export async function startNewRun(
  caseId: ConceptCardCaseId = 'primary-31'
): Promise<NewRunApiResponse> {
  let res: Response;
  try {
    res = await fetch('/api/new-run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ caseId }),
    });
  } catch {
    throw new ApiClientError('Network error while starting a new run.', 0, 'NETWORK_ERROR', true);
  }

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }
  return (await res.json()) as NewRunApiResponse;
}

export async function submitTutorTurn(params: {
  stateToken: string;
  message: string;
  showSolution?: boolean;
}): Promise<TutorApiResponse> {
  let res: Response;
  try {
    res = await fetch('/api/tutor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        stateToken: params.stateToken,
        message: params.message,
        showSolution: Boolean(params.showSolution),
      }),
    });
  } catch {
    throw new ApiClientError(
      'Network error. Your turn was not counted — you can retry safely.',
      0,
      'NETWORK_ERROR',
      true
    );
  }

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }
  return (await res.json()) as TutorApiResponse;
}
