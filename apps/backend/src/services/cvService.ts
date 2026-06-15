import { Inject, Injectable } from '@gulux/gulux';
import FloatingProductDetector from '../detectors/floatingProductDetector';
import HandAnomalyDetector from '../detectors/handAnomalyDetector';
import HeterochromiaDetector from '../detectors/heterochromiaDetector';
import type { CvCheckResult, CvDetector } from '../types/cv';

@Injectable()
export default class CvService {
  @Inject(HandAnomalyDetector)
  private readonly handAnomalyDetector!: HandAnomalyDetector;

  @Inject(HeterochromiaDetector)
  private readonly heterochromiaDetector!: HeterochromiaDetector;

  @Inject(FloatingProductDetector)
  private readonly floatingProductDetector!: FloatingProductDetector;

  public async checkImage(imagePath: string): Promise<CvCheckResult> {
    const detectors: CvDetector[] = [
      this.handAnomalyDetector,
      this.heterochromiaDetector,
      this.floatingProductDetector,
    ];
    const findings = (
      await Promise.all(detectors.map((detector) => detector.detect(imagePath)))
    ).flat();
    return {
      passed: findings.length === 0,
      findings,
      summary: findings.length ? `CV detected ${findings.length} finding(s)` : 'CV precheck passed',
    };
  }
}
