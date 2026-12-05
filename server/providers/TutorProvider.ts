import type { TutorModelOutput } from '../../shared/types.js';
import type { BuiltPrompt } from '../services/promptBuilder.js';

export interface TutorProvider {
  readonly name: string;
  generate(prompt: BuiltPrompt): Promise<TutorModelOutput>;
}
