import { Inject, Injectable } from '@gulux/gulux';
import InspectionQueue from '../queues/inspectionQueue';
import OutboxRepository from '../repositories/outboxRepository';
import { OUTBOX_EVENT_TYPE, type OutboxEvent } from '../types/outbox';

const DEFAULT_BATCH_SIZE = 20;

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

@Injectable()
export default class OutboxDispatcherService {
  public constructor(
    @Inject(OutboxRepository)
    private readonly outboxRepository: Pick<
      OutboxRepository,
      'claimPendingEvents' | 'markPublished' | 'markFailed'
    >,
    @Inject(InspectionQueue)
    private readonly inspectionQueue: Pick<InspectionQueue, 'add'>,
  ) {}

  public async dispatchBatch(limit = DEFAULT_BATCH_SIZE) {
    const events = await this.outboxRepository.claimPendingEvents(limit);
    let published = 0;
    let failed = 0;

    for (const event of events) {
      try {
        await this.publishEvent(event);
        await this.outboxRepository.markPublished(event.id);
        published += 1;
      } catch (error) {
        failed += 1;
        await this.outboxRepository.markFailed(event.id, getErrorMessage(error));
      }
    }

    return { claimed: events.length, published, failed };
  }

  private async publishEvent(event: OutboxEvent) {
    if (event.eventType !== OUTBOX_EVENT_TYPE.InspectionTaskQueued) {
      throw new Error(`unsupported outbox event type: ${event.eventType}`);
    }
    await this.inspectionQueue.add(event.payload.taskId);
  }
}
