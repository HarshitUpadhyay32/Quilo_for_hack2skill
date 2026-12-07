import { z } from 'zod';
import { MAX_HINTS, MAX_MESSAGE_LENGTH, MAX_TURNS } from '../../shared/rules.js';

export const conceptCardCaseIdSchema = z.enum([
  'primary-31',
  'first-element',
  'last-element',
  'absent-target',
  'empty-array',
  'single-element',
]);

export const tutorRequestSchema = z
  .object({
    stateToken: z.string().min(10).max(4096),
    message: z.string().max(MAX_MESSAGE_LENGTH),
    showSolution: z.boolean().optional().default(false),
  })
  .strict();

export const newRunRequestSchema = z
  .object({
    caseId: conceptCardCaseIdSchema.optional(),
  })
  .strict()
  .optional();

export const runStateSchema = z.object({
  runId: z.string().min(1),
  caseId: conceptCardCaseIdSchema.optional().default('primary-31'),
  turnsUsed: z.number().int().min(0).max(MAX_TURNS),
  hintsGiven: z.number().int().min(0).max(MAX_HINTS),
  clarificationUsed: z.boolean(),
  previousHints: z.array(z.string()),
  previousLearnerResponses: z.array(z.string()).default([]),
  completed: z.boolean(),
  label: z.enum(['Demonstrated Understanding', 'Developing', 'Getting Started']).nullable(),
  outcome: z.enum(['IN_PROGRESS', 'SOLVED', 'REVEALED']),
});

export const tutorModelOutputSchema = z.object({
  classification: z.enum([
    'CORRECT',
    'PARTIAL',
    'INCORRECT',
    'MISSING_INFO',
    'OFF_TOPIC',
    'INJECTION',
    'EMPTY',
    'SHOW_SOLUTION',
  ]),
  misconception: z.string(),
  missing_parts: z.array(z.string()),
  tutor_message: z.string().min(1),
  action: z.enum(['ASSESS_ONLY', 'CLARIFY_OR_HINT1', 'HINT2', 'REVEAL', 'REDIRECT']),
  evidence_for_label: z.string(),
  next_step: z.string(),
});
