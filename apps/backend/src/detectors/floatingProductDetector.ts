import { Injectable } from '@gulux/gulux';
import type { CvFindingPayload } from '@qa-platform/shared';
import type { CvDetector } from '../types/cv';

@Injectable()
export default class FloatingProductDetector implements CvDetector {
  public async detect(_imagePath: string): Promise<CvFindingPayload[]> {
    return [];
  }
}
