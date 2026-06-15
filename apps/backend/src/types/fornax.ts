import type { InspectionFindingDTO } from '@qa-platform/shared';

export interface FornaxCheckResult {
  passed: boolean;
  findings: Array<Omit<InspectionFindingDTO, 'id' | 'taskId' | 'createdAt' | 'source'>>;
  summary: string;
}
