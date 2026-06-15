import { Injectable } from '@gulux/gulux';
import { INSPECTION_RESULT } from '@qa-platform/shared';
import type { FornaxCheckResult } from '../types/fornax';

@Injectable()
export default class RuleService {
  public decideFromModelResult(modelResult: FornaxCheckResult) {
    return modelResult.passed ? INSPECTION_RESULT.Passed : INSPECTION_RESULT.Failed;
  }
}
