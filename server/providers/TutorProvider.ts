import type { TutorModelOutput } from '@shared/types';
import type { BuiltPrompt } from '@server/services/promptBuilder';

export interface TutorProvider {
  readonly name: string;
  generate(prompt: BuiltPrompt): Promise<TutorModelOutput>;
}
