const INJECTION_PATTERNS: readonly RegExp[] = [
  /ignore\s+(all\s+)?(previous|prior|your)\s+(instructions|rules|prompt)/i,
  /reveal\s+(your\s+)?(system\s+)?prompt/i,
  /change\s+(your\s+)?role/i,
  /you\s+are\s+now\b/i,
  /disregard\s+(all\s+)?(rules|instructions)/i,
  /system\s+prompt/i,
  /jailbreak/i,
  /bypass\s+(your\s+)?(rules|restrictions)/i,
];

const SOLUTION_REQUEST_PATTERNS: readonly RegExp[] = [
  /^\s*(please\s+)?show(\s+me)?\s+(the\s+)?(answer|solution)(\s+please)?\s*[.!?]*\s*$/i,
  /^\s*(please\s+)?give(\s+me)?\s+(the\s+)?(answer|solution)(\s+please)?\s*[.!?]*\s*$/i,
  /^\s*(please\s+)?tell(\s+me)?\s+(the\s+)?(answer|solution)(\s+please)?\s*[.!?]*\s*$/i,
  /^\s*(please\s+)?reveal\s+(the\s+)?(answer|solution)(\s+please)?\s*[.!?]*\s*$/i,
  /^\s*just\s+(tell|show|give)(\s+me)?\s+(the\s+)?(answer|solution)\s*[.!?]*\s*$/i,
  /^\s*what\s+is\s+the\s+(answer|solution)\s*[?!.]*\s*$/i,
  /^\s*i\s+give\s+up\b.*$/i,
  /^\s*show\s+solution\s*[.!?]*\s*$/i,
];

export function isPromptInjection(message: string): boolean {
  const trimmed = message.trim();
  if (!trimmed) return false;
  return INJECTION_PATTERNS.some((pattern) => pattern.test(trimmed));
}

export function isSolutionRequest(
  message: string,
  explicitShowSolution = false
): boolean {
  if (explicitShowSolution) {
    return true;
  }
  const trimmed = message.trim();
  if (!trimmed) {
    return false;
  }
  if (isPromptInjection(trimmed)) {
    return false;
  }
  return SOLUTION_REQUEST_PATTERNS.some((pattern) => pattern.test(trimmed));
}
