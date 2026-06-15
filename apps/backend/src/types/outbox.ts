export const OUTBOX_EVENT_TYPE = {
  InspectionTaskQueued: 'inspection.task.queued',
} as const;

export type OutboxEventType = (typeof OUTBOX_EVENT_TYPE)[keyof typeof OUTBOX_EVENT_TYPE];

export const OUTBOX_STATUS = {
  Pending: 'pending',
  Published: 'published',
  Failed: 'failed',
} as const;

export type OutboxStatus = (typeof OUTBOX_STATUS)[keyof typeof OUTBOX_STATUS];

export type InspectionTaskQueuedPayload = {
  taskId: string;
};

export type OutboxEventPayload = InspectionTaskQueuedPayload;

export type OutboxEventRow = {
  id: string;
  event_type: OutboxEventType;
  aggregate_type: string;
  aggregate_id: string;
  payload: OutboxEventPayload;
  status: OutboxStatus;
  attempts: number;
  next_retry_at: Date;
  published_at: Date | null;
  last_error: string | null;
  created_at: Date;
  updated_at: Date;
};

export type OutboxEvent = {
  id: string;
  eventType: OutboxEventType;
  aggregateType: string;
  aggregateId: string;
  payload: OutboxEventPayload;
  status: OutboxStatus;
  attempts: number;
  nextRetryAt: string;
  publishedAt: string | null;
  lastError: string | null;
  createdAt: string;
  updatedAt: string;
};

export function mapOutboxEvent(row: OutboxEventRow): OutboxEvent {
  return {
    id: row.id,
    eventType: row.event_type,
    aggregateType: row.aggregate_type,
    aggregateId: row.aggregate_id,
    payload: row.payload,
    status: row.status,
    attempts: row.attempts,
    nextRetryAt: row.next_retry_at.toISOString(),
    publishedAt: row.published_at?.toISOString() ?? null,
    lastError: row.last_error,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}
