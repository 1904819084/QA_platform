import { Injectable } from '@gulux/gulux';
import { Queue } from 'bullmq';
import { env } from '../config/env';

export const INSPECTION_QUEUE_NAME = 'qa-platform-inspection';
export const INSPECTION_JOB_NAME = 'inspect-media';
export type InspectionJobName = typeof INSPECTION_JOB_NAME;

export interface InspectionJobData {
  taskId: string;
}

export function createInspectionQueueConnectionOptions() {
  return {
    host: env.redis.host,
    port: env.redis.port,
    password: env.redis.password,
    maxRetriesPerRequest: null,
  };
}

export function createInspectionQueue() {
  return new Queue<InspectionJobData, void, InspectionJobName>(INSPECTION_QUEUE_NAME, {
    connection: createInspectionQueueConnectionOptions(),
  });
}

export function createInspectionJobId(taskId: string) {
  return `inspection:${taskId}`;
}

@Injectable()
export default class InspectionQueue {
  private readonly queue = createInspectionQueue();

  public async add(taskId: string) {
    await this.queue.add(
      INSPECTION_JOB_NAME,
      { taskId },
      {
        jobId: createInspectionJobId(taskId),
        attempts: 2,
        backoff: { type: 'exponential', delay: 3000 },
      },
    );
  }
}
