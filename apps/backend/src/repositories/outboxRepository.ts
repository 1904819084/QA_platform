import { Inject, Injectable } from '@gulux/gulux';
import { nanoid } from 'nanoid';
import type { Queryable } from './postgres';
import PostgresRepository from './postgres';
import {
  OUTBOX_STATUS,
  mapOutboxEvent,
  type OutboxEventPayload,
  type OutboxEventRow,
  type OutboxEventType,
} from '../types/outbox';

const MAX_ERROR_LENGTH = 2000;
const DEFAULT_BATCH_SIZE = 20;

@Injectable()
export default class OutboxRepository {
  public constructor(
    @Inject(PostgresRepository)
    private readonly postgres: PostgresRepository,
  ) {}

  public async createEvent(
    input: {
      eventType: OutboxEventType;
      aggregateType: string;
      aggregateId: string;
      payload: OutboxEventPayload;
    },
    client: Queryable = this.postgres,
  ) {
    const result = await client.query<OutboxEventRow>(
      `INSERT INTO outbox_events (
        id, event_type, aggregate_type, aggregate_id, payload, status
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *`,
      [
        nanoid(),
        input.eventType,
        input.aggregateType,
        input.aggregateId,
        input.payload,
        OUTBOX_STATUS.Pending,
      ],
    );
    return mapOutboxEvent(result.rows[0]);
  }

  public async claimPendingEvents(limit = DEFAULT_BATCH_SIZE) {
    return this.postgres.transaction(async (client) => {
      const result = await client.query<OutboxEventRow>(
        `SELECT *
         FROM outbox_events
         WHERE status IN ($1, $2)
           AND next_retry_at <= now()
         ORDER BY created_at ASC
         LIMIT $3
         FOR UPDATE SKIP LOCKED`,
        [OUTBOX_STATUS.Pending, OUTBOX_STATUS.Failed, limit],
      );
      return result.rows.map(mapOutboxEvent);
    });
  }

  public async markPublished(id: string) {
    await this.postgres.query(
      `UPDATE outbox_events
       SET status = $2,
           published_at = now(),
           last_error = NULL,
           updated_at = now()
       WHERE id = $1`,
      [id, OUTBOX_STATUS.Published],
    );
  }

  public async markFailed(id: string, error: string) {
    await this.postgres.query(
      `UPDATE outbox_events
       SET status = $2,
           attempts = attempts + 1,
           next_retry_at = now() + (
             LEAST(60000, POWER(2, GREATEST(attempts, 0)) * 1000)::text || ' milliseconds'
           )::interval,
           last_error = $3,
           updated_at = now()
       WHERE id = $1`,
      [id, OUTBOX_STATUS.Failed, error.slice(0, MAX_ERROR_LENGTH)],
    );
  }
}
