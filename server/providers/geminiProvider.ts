import { tutorModelOutputSchema } from '../models/schemas.js';
import type { BuiltPrompt } from '../services/promptBuilder.js';
import { withRetry } from '../utils/retry.js';
import type { TutorModelOutput } from '../../shared/types.js';
import type { TutorProvider } from './TutorProvider.js';

export class ProviderError extends Error {
  readonly statusCode: number;
  constructor(message: string, statusCode = 502) {
    super(message);
    this.name = 'ProviderError';
    this.statusCode = statusCode;
  }
}

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    classification: {
      type: 'STRING',
      enum: [
        'CORRECT',
        'PARTIAL',
        'INCORRECT',
        'MISSING_INFO',
        'OFF_TOPIC',
        'INJECTION',
        'EMPTY',
        'SHOW_SOLUTION',
      ],
    },
    misconception: { type: 'STRING' },
    missing_parts: { type: 'ARRAY', items: { type: 'STRING' } },
    tutor_message: { type: 'STRING' },
    action: {
      type: 'STRING',
      enum: ['ASSESS_ONLY', 'CLARIFY_OR_HINT1', 'HINT2', 'REVEAL', 'REDIRECT'],
    },
    evidence_for_label: { type: 'STRING' },
    next_step: { type: 'STRING' },
  },
  required: [
    'classification',
    'misconception',
    'missing_parts',
    'tutor_message',
    'action',
    'evidence_for_label',
    'next_step',
  ],
};

export interface GeminiProviderConfig {
  apiKey: string;
  model: string;
  timeoutMs: number;
}

export class GeminiProvider implements TutorProvider {
  readonly name = 'gemini';
  private readonly config: GeminiProviderConfig;

  constructor(config: GeminiProviderConfig) {
    this.config = config;
  }

  async generate(prompt: BuiltPrompt): Promise<TutorModelOutput> {
    if (!this.config.apiKey) {
      throw new ProviderError('Missing GEMINI_API_KEY', 500);
    }

    try {
      return await withRetry(
        () => this.callOnce(prompt, this.config.model),
        {
          retries: 1,
          baseDelayMs: 300,
          shouldRetry: (err) =>
          err instanceof ProviderError && (err.statusCode >= 500 || err.statusCode === 429),
        }
      );
    } catch (error) {
      const fallbackModel = 'gemini-3.5-flash-lite';
      if (
        error instanceof ProviderError &&
        error.statusCode === 404 &&
        this.config.model !== fallbackModel
      ) {
        return this.callOnce(prompt, fallbackModel);
      }
      throw error;
    }
  }

  private async callOnce(prompt: BuiltPrompt, model: string): Promise<TutorModelOutput> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.config.timeoutMs);

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(this.config.apiKey)}`;

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: prompt.systemInstruction }],
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: prompt.userPrompt }],
            },
          ],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: 'application/json',
            responseSchema: RESPONSE_SCHEMA,
          },
        }),
      });

      if (!res.ok) {
        throw new ProviderError(`Gemini API error: ${res.status}`, res.status);
      }

      const data = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };

      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) {
        throw new ProviderError('Empty response from Gemini', 502);
      }

      const parsedJson: unknown = JSON.parse(rawText);
      return tutorModelOutputSchema.parse(parsedJson);
    } catch (error) {
      if (error instanceof ProviderError) {
        throw error;
      }
      if (error instanceof Error && error.name === 'AbortError') {
        throw new ProviderError('Gemini request timed out', 504);
      }
      throw new ProviderError('Malformed or invalid Gemini output', 502);
    } finally {
      clearTimeout(timer);
    }
  }
}
