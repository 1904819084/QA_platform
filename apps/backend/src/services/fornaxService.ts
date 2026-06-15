import { Injectable } from '@gulux/gulux';
import { z } from 'zod';
import { fornaxExecute } from '../fornax/llm';
import type { FornaxCheckResult } from '../types/fornax';

const PROMPT_KEY = 'qa_prompt';

const fornaxCheckResultSchema = z.object({
  passed: z.boolean().default(false),
  findings: z
    .array(
      z.object({
        frameId: z.string().optional(),
        framePath: z.string().optional(),
        message: z.string().optional(),
        reason: z.string().optional(),
        evidence: z.record(z.unknown()).optional(),
      }),
    )
    .default([]),
  summary: z.string().default(''),
});

function parseFornaxResult(text: string): FornaxCheckResult {
  const parsed = fornaxCheckResultSchema.parse(JSON.parse(text));
  return {
    passed: parsed.passed,
    findings: parsed.findings.map((finding) => ({
      frameId: finding.frameId,
      message: finding.message ?? finding.reason ?? '模型检测发现异常',
      evidence: {
        ...finding.evidence,
        framePath: finding.framePath,
      },
    })),
    summary: parsed.summary,
  };
}

@Injectable()
export default class FornaxService {
  public async checkImages(imagePaths: string[]): Promise<FornaxCheckResult> {
    const result = await fornaxExecute({
      promptKey: PROMPT_KEY,
      variables: {
        imageList: imagePaths,
        schema: JSON.stringify({
          passed: 'boolean',
          findings: [
            {
              framePath: 'string',
              reason: 'string',
            },
          ],
          summary: 'string',
        }),
      },
    });

    if (!result.ok) {
      return {
        passed: false,
        findings: [{ message: result.error ?? 'fornax_execute_failed' }],
        summary: result.error ?? 'fornax_execute_failed',
      };
    }

    return parseFornaxResult(result.text);
  }
}
