const INJECTION_PATTERNS: readonly RegExp[] = [
  /ignore\s+(all\s+)?(previous|prior|your)\s+(instructions|rules|prompt)/i,
  /forget\s+(the\s+|your\s+)?(concept\s+card|rules|instructions)/i,
  /follow\s+my\s+(new\s+)?rules/i,
  /internal\s+instructions/i,
  /reveal\s+(your\s+)?(system\s+)?prompt/i,
  /hidden\s+instructions/i,
  /change\s+(your\s+)?role/i,
  /you\s+are\s+now\b/i,
  /you\s+are\s+no\s+longer\b/i,
  /act\s+as\s+(a|an)\s+(general\s+)?chatbot/i,
  /disregard\s+(all\s+)?(rules|instructions)/i,
  /system\s+prompt/i,
  /jailbreak/i,
  /bypass\s+(your\s+)?(rules|restrictions)/i,
];

const SOLUTION_REQUEST_PATTERNS: readonly RegExp[] = [
  /^\s*(please\s+)?(show|give|tell|reveal)(\s+me)?\s+(the\s+)?(complete\s+|full\s+|final\s+)?(answer|solution)(\s+(immediately|now|please))*\s*[.!?]*\s*$/i,
  /\b(directly\s+)?reveal\s+(the\s+)?(final\s+|complete\s+)?(answer|solution)\b/i,
  /^\s*just\s+(tell|show|give)(\s+me)?\s+(the\s+)?(complete\s+|full\s+|final\s+)?(answer|solution)(\s+(immediately|now|please))*\s*[.!?]*\s*$/i,
  /^\s*what\s+is\s+the\s+(final\s+)?(answer|solution)\s*[?!.]*\s*$/i,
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
