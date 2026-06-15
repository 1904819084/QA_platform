import { Inject, Injectable } from '@gulux/gulux';
import type { FrameType } from '@qa-platform/shared';
import { mapFrame, type FrameRow } from '../types/task';
import PostgresRepository from './postgres';

@Injectable()
export default class FrameRepository {
  @Inject(PostgresRepository)
  private readonly postgres!: PostgresRepository;

  public async createFrame(input: {
    id: string;
    taskId: string;
    frameType: FrameType;
    timestampMs: number;
    path: string;
    phash?: string;
  }) {
    const result = await this.postgres.query<FrameRow>(
      `INSERT INTO extracted_frames (id, task_id, frame_type, timestamp_ms, path, phash)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [input.id, input.taskId, input.frameType, input.timestampMs, input.path, input.phash],
    );
    return mapFrame(result.rows[0]);
  }

  public async listFrames(taskId: string) {
    const result = await this.postgres.query<FrameRow>(
      'SELECT * FROM extracted_frames WHERE task_id = $1 ORDER BY timestamp_ms ASC',
      [taskId],
    );
    return result.rows.map(mapFrame);
  }

  public async updateCvResult(frameId: string, cvResult: Record<string, unknown>) {
    const result = await this.postgres.query<FrameRow>(
      `UPDATE extracted_frames
       SET cv_result_json = $2
       WHERE id = $1
       RETURNING *`,
      [frameId, cvResult],
    );
    return mapFrame(result.rows[0]);
  }
}
