import { Inject, Injectable } from '@gulux/gulux';
import type { InspectionResult } from '@qa-platform/shared';
import { nanoid } from 'nanoid';
import PostgresRepository from './postgres';

@Injectable()
export default class ReviewActionRepository {
  public constructor(
    @Inject(PostgresRepository)
    private readonly postgres: PostgresRepository,
  ) {}

  public async createAction(input: {
    taskId: string;
    fromResult?: InspectionResult;
    toResult: InspectionResult;
    reviewerId?: string;
    reviewerName?: string;
    cqcAnnotation?: Record<string, unknown>;
  }) {
    await this.postgres.query(
      `INSERT INTO task_review_actions (
        id, task_id, from_result, to_result, reviewer_id, reviewer_name, cqc_annotation_json
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        nanoid(),
        input.taskId,
        input.fromResult,
        input.toResult,
        input.reviewerId,
        input.reviewerName,
        input.cqcAnnotation ?? {},
      ],
    );
  }
}
