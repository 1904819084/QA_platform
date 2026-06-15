import type { CvFindingPayload } from '@qa-platform/shared';

export interface CvCheckResult {
  passed: boolean;
  findings: CvFindingPayload[];
  summary: string;
}

export interface CvDetector {
  detect(imagePath: string): Promise<CvFindingPayload[]>;
}
