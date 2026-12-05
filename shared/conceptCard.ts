import type { ReferenceStep } from './types.js';

export const CONCEPT_CARD = {
  topic: 'Binary Search',
  array: [3, 8, 12, 17, 23, 31, 38, 42, 56] as const,
  target: 31,
  finalIndex: 5,
  midsInspectedCount: 3,
  midSequence: [4, 6, 5] as const,
  referenceTrace: [
    {
      iteration: 1,
      low: 0,
      high: 8,
      mid: 4,
      value: 23,
      comparison: '23 < 31',
      update: 'low = 5',
    },
    {
      iteration: 2,
      low: 5,
      high: 8,
      mid: 6,
      value: 38,
      comparison: '38 > 31',
      update: 'high = 5',
    },
    {
      iteration: 3,
      low: 5,
      high: 5,
      mid: 5,
      value: 31,
      comparison: '31 === 31',
      update: 'found at index 5',
    },
  ] as readonly ReferenceStep[],
  learningNotes: [
    'Binary search operates on a sorted array by maintaining inclusive bounds low and high (initially 0 and length - 1).',
    'Each step computes mid = Math.floor((low + high) / 2) and compares array[mid] with the target.',
    'If array[mid] === target, the target is found at mid.',
    'If array[mid] < target, discard the left half by setting low = mid + 1.',
    'If array[mid] > target, discard the right half by setting high = mid - 1.',
    'Repeat while low <= high. If low > high, the target is not present.',
    'Time complexity is O(log n) and iterative auxiliary space is O(1). Assumes sorted ascending distinct elements.',
  ] as const,
  evaluationCheckpoints: [
    'Correct mid index sequence: 4, 6, 5',
    'Correct bound updates: low = 5 after mid 4 (23 < 31), high = 5 after mid 6 (38 > 31)',
    'Correct final index: 5',
    'Correct number of middle elements inspected: 3',
  ] as const,
  sampleAnswers: {
    fullyCorrect:
      'Start with low = 0, high = 8. Iteration 1: mid = 4 (value 23 < 31), so set low = 5. Iteration 2: low = 5, high = 8, mid = 6 (value 38 > 31), so set high = 5. Iteration 3: low = 5, high = 5, mid = 5 (value 31 == 31). Found at index 5 after inspecting 3 middle elements (mids 4, 6, 5).',
    partial:
      'First mid is 4, value is 23 which is less than 31, so we look in the right half and find 31 at index 5.',
    oneByOneScanning:
      'Check index 0 (3), index 1 (8), index 2 (12), index 3 (17), index 4 (23), and index 5 (31) to find it.',
  } as const,
} as const;
