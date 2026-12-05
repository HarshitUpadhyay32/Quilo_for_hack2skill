import { MAX_MESSAGE_LENGTH } from '../../shared/rules.js';

// eslint-disable-next-line no-control-regex
const CONTROL_CHARS_REGEX = /[\x00-\x1F\x7F]/g;

export function sanitizeLearnerMessage(raw: string): string {
  const withoutControls = raw.replace(CONTROL_CHARS_REGEX, ' ');
  return withoutControls.trim().slice(0, MAX_MESSAGE_LENGTH);
}
