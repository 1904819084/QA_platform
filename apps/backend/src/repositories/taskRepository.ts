import { Inject, Injectable } from '@gulux/gulux';
import type {
  FinalResultSource,
  InspectionResult,
  MediaType,
  TaskListQuery,
  TaskStatus,
} from '@qa-platform/shared';
import { mapTask, type TaskRow } from '../types/task';
import PostgresRepository, { type Queryable } from './postgres';

@Injectable()
export default class TaskRepository {
  @Inject(PostgresRepository)
  private readonly postgres!: PostgresRepository;

  public async createTask(
    input: {
      id: string;
      mediaType: MediaType;
      originalFilename: string;
      originalPath: string;
    },
    client: Queryable = this.postgres,
  ) {
    const result = await client.query<TaskRow>(
      `INSERT INTO inspection_tasks (
        id, media_type, status, original_filename, original_path
      ) VALUES ($1, $2, 'queued', $3, $4)
      RETURNING *`,
      [input.id, input.mediaType, input.originalFilename, input.originalPath],
    );
    return mapTask(result.rows[0]);
  }

  public async listTasks(query: TaskListQuery = {}) {
    const filters: string[] = [];
    const values: unknown[] = [];
    if (query.status) {
      values.push(query.status);
      filters.push(`status = $${values.length}`);
    }
    if (query.finalResult) {
      values.push(query.finalResult);
      filters.push(`final_result = $${values.length}`);
    }
    if (query.mediaType) {
      values.push(query.mediaType);
      filters.push(`media_type = $${values.length}`);
    }
    const whereClause = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
    const result = await this.postgres.query<TaskRow>(
      `SELECT * FROM inspection_tasks ${whereClause} ORDER BY created_at DESC`,
      values,
    );
    return result.rows.map(mapTask);
  }

  public async getTaskById(id: string) {
    const result = await this.postgres.query<TaskRow>(
      'SELECT * FROM inspection_tasks WHERE id = $1',
      [id],
    );
    const row = result.rows[0];
    return row ? mapTask(row) : null;
  }

  public async updateStatus(
    id: string,
    status: TaskStatus,
    patch: {
      machineResult?: InspectionResult | null;
      finalResult?: InspectionResult | null;
      finalResultSource?: FinalResultSource;
      cvResult?: Record<string, unknown>;
      modelResult?: Record<string, unknown>;
      finalResultJson?: Record<string, unknown>;
      errorMessage?: string | null;
      thumbnailPath?: string;
      durationMs?: number;
      width?: number;
      height?: number;
    } = {},
    client: Queryable = this.postgres,
  ) {
    const result = await client.query<TaskRow>(
      `UPDATE inspection_tasks
       SET status = $2,
           machine_result = COALESCE($3, machine_result),
           final_result = COALESCE($4, final_result),
           final_result_source = COALESCE($5, final_result_source),
           cv_result_json = COALESCE($6, cv_result_json),
           model_result_json = COALESCE($7, model_result_json),
           final_result_json = COALESCE($8, final_result_json),
           error_message = $9,
           thumbnail_path = COALESCE($10, thumbnail_path),
           duration_ms = COALESCE($11, duration_ms),
           width = COALESCE($12, width),
           height = COALESCE($13, height),
           updated_at = now()
       WHERE id = $1
       RETURNING *`,
      [
        id,
        status,
        patch.machineResult,
        patch.finalResult,
        patch.finalResultSource,
        patch.cvResult,
        patch.modelResult,
        patch.finalResultJson,
        patch.errorMessage ?? null,
        patch.thumbnailPath,
        patch.durationMs,
        patch.width,
        patch.height,
      ],
    );
    return mapTask(result.rows[0]);
  }
}
