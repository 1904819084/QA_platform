import { Container } from '@gulux/gulux';
import InspectionQueue from '../queues/inspectionQueue';
import OutboxRepository from '../repositories/outboxRepository';
import PostgresRepository from '../repositories/postgres';
import OutboxDispatcherService from '../services/outboxDispatcherService';

const DISPATCH_INTERVAL_MS = 2000;

export function createOutboxDispatcherContainer() {
  const container = new Container('outbox-dispatcher');
  container.set({ type: PostgresRepository });
  container.set({ type: OutboxRepository });
  container.set({ type: InspectionQueue });
  container.set({ type: OutboxDispatcherService });
  return container;
}

export function startOutboxDispatcher() {
  const container = createOutboxDispatcherContainer();
  const dispatcher = container.get(OutboxDispatcherService);
  let running = false;

  const tick = async () => {
    if (running) {
      return;
    }
    running = true;
    try {
      const result = await dispatcher.dispatchBatch();
      if (result.claimed > 0) {
        console.info(
          `[outbox-dispatcher] claimed=${result.claimed} published=${result.published} failed=${result.failed}`,
        );
      }
    } catch (error) {
      console.error('[outbox-dispatcher] dispatch batch failed', error);
    } finally {
      running = false;
    }
  };

  void tick();
  const timer = setInterval(() => {
    void tick();
  }, DISPATCH_INTERVAL_MS);

  console.info(`[outbox-dispatcher] started interval=${DISPATCH_INTERVAL_MS}ms`);
  return {
    stop() {
      clearInterval(timer);
    },
  };
}

if (process.argv[1]?.endsWith('outboxDispatcher.ts')) {
  startOutboxDispatcher();
}
