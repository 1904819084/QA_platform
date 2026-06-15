import { Inject, Injectable } from '@gulux/gulux';
import {
  FINAL_RESULT_SOURCE,
  TASK_STATUS,
  type ReviewTaskRequest,
  type TaskListQuery,
} from '@qa-platform/shared';
import FindingRepository from '../repositories/findingRepository';
import FrameRepository from '../repositories/frameRepository';
import ReviewActionRepository from '../repositories/reviewActionRepository';
import TaskRepository from '../repositories/taskRepository';
import InspectionQueue from '../queues/inspectionQueue';
import { AppError } from '../utils/appError';

@Injectable()
export default class TaskService {
  @Inject(TaskRepository)
  private readonly taskRepository!: TaskRepository;

  @Inject(FrameRepository)
  private readonly frameRepository!: FrameRepository;

  @Inject(FindingRepository)
  private readonly findingRepository!: FindingRepository;

  @Inject(ReviewActionRepository)
  private readonly reviewActionRepository!: ReviewActionRepository;

  @Inject(InspectionQueue)
  private readonly inspectionQueue!: InspectionQueue;

  public async listTasks(query: TaskListQuery) {
    return this.taskRepository.listTasks(query);
  }

  public async getTaskDetail(id: string) {
    const task = await this.taskRepository.getTaskById(id);
    if (!task) {
      throw new AppError('task_not_found', 404, 'Task not found');
    }
    const [frames, findings] = await Promise.all([
      this.frameRepository.listFrames(id),
      this.findingRepository.listFindings(id),
    ]);
    return { task, frames, findings };
  }

  public async listFrames(id: string) {
    return this.frameRepository.listFrames(id);
  }

  public async retryTask(id: string) {
    const task = await this.taskRepository.getTaskById(id);
    if (!task) {
      throw new AppError('task_not_found', 404, 'Task not found');
    }
    await this.taskRepository.updateStatus(id, TASK_STATUS.Queued);
    await this.inspectionQueue.add(id);
    return this.taskRepository.getTaskById(id);
  }

  public async reviewTask(id: string, request: ReviewTaskRequest) {
    const task = await this.taskRepository.getTaskById(id);
    if (!task) {
      throw new AppError('task_not_found', 404, 'Task not found');
    }
    await this.reviewActionRepository.createAction({
      taskId: id,
      fromResult: task.finalResult,
      toResult: request.result,
      cqcAnnotation: request.cqcAnnotation,
    });
    return this.taskRepository.updateStatus(id, TASK_STATUS.Completed, {
      finalResult: request.result,
      finalResultSource: FINAL_RESULT_SOURCE.Manual,
      finalResultJson: {
        source: 'manual',
        cqcAnnotation: request.cqcAnnotation ?? {},
      },
    });
  }
}
