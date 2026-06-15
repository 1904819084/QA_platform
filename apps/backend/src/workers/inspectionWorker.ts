import { Worker } from 'bullmq';
import { env } from '../config/env';
import {
  INSPECTION_QUEUE_NAME,
  createInspectionQueueConnectionOptions,
  type InspectionJobData,
} from '../queues/inspectionQueue';
import InspectionProcessor from './inspectionProcessor';
import { createInspectionWorkerContainer } from './inspectionWorkerContainer';

export function startInspectionWorker(processor: InspectionProcessor) {
  const worker = new Worker<InspectionJobData>(
    INSPECTION_QUEUE_NAME,
    async (job) => {
      await processor.process(job.data.taskId);
    },
    {
      connection: createInspectionQueueConnectionOptions(),
      concurrency: env.inspectionQueue.concurrency,
    },
  );

  worker.on('failed', (job, error) => {
    console.error(`[inspection-worker] job ${job?.id ?? 'unknown'} failed`, error);
  });

  console.info(
    `[inspection-worker] started queue=${INSPECTION_QUEUE_NAME} concurrency=${env.inspectionQueue.concurrency}`,
  );
  return worker;
}

export function bootstrapInspectionWorker() {
  const container = createInspectionWorkerContainer();
  return startInspectionWorker(container.get(InspectionProcessor));
}

if (process.argv[1]?.endsWith('inspectionWorker.ts')) {
  void Promise.resolve(bootstrapInspectionWorker()).catch((error) => {
    console.error(error instanceof Error ? (error.stack ?? error.message) : error);
    process.exitCode = 1;
  });
}
