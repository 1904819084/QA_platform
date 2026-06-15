export const TASK_STATUS = {
  Queued: 'queued',
  Processing: 'processing',
  Completed: 'completed',
  Failed: 'failed',
} as const;

export type TaskStatus = (typeof TASK_STATUS)[keyof typeof TASK_STATUS];

export const INSPECTION_RESULT = {
  Passed: 'passed',
  Failed: 'failed',
} as const;

export type InspectionResult = (typeof INSPECTION_RESULT)[keyof typeof INSPECTION_RESULT];

export const FINAL_RESULT_SOURCE = {
  Machine: 'machine',
  Manual: 'manual',
} as const;

export type FinalResultSource = (typeof FINAL_RESULT_SOURCE)[keyof typeof FINAL_RESULT_SOURCE];
