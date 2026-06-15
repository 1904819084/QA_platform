import { Inject, Injectable } from '@gulux/gulux';
import type { CvFindingPayload, InspectionFindingDTO } from '@qa-platform/shared';
import { nanoid } from 'nanoid';
import { mapFinding, type FindingRow } from '../types/task';
import PostgresRepository from './postgres';

@Injectable()
export default class FindingRepository {
  @Inject(PostgresRepository)
  private readonly postgres!: PostgresRepository;

  public async createFinding(input: {
    taskId: string;
    frameId?: string;
    source: InspectionFindingDTO['source'];
    finding: CvFindingPayload;
  }) {
    const result = await this.postgres.query<FindingRow>(
      `INSERT INTO inspection_findings (
        id, task_id, frame_id, source, message, evidence_json
       ) VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        nanoid(),
        input.taskId,
        input.frameId,
        input.source,
        input.finding.message,
        input.finding.evidence ?? {},
      ],
    );
    return mapFinding(result.rows[0]);
  }

  public async listFindings(taskId: string) {
    const result = await this.postgres.query<FindingRow>(
      'SELECT * FROM inspection_findings WHERE task_id = $1 ORDER BY created_at ASC',
      [taskId],
    );
    return result.rows.map(mapFinding);
  }
}
