import { Inject } from '@gulux/gulux';
import { Body, Controller, Get, Param, Post, Query } from '@gulux/gulux/application-http';
import type {
  InspectionResult,
  MediaType,
  ReviewTaskRequest,
  TaskListQuery,
  TaskStatus,
} from '@qa-platform/shared';
import TaskService from '../services/taskService';

@Controller({ path: '/tasks' })
export default class TaskController {
  @Inject(TaskService)
  private readonly taskService!: TaskService;

  @Get('')
  public async listTasks(
    @Query('status') status?: TaskStatus,
    @Query('finalResult') finalResult?: InspectionResult,
    @Query('mediaType') mediaType?: MediaType,
  ) {
    const query: TaskListQuery = { status, finalResult, mediaType };
    return {
      items: await this.taskService.listTasks(query),
    };
  }

  @Get('/:id')
  public getTask(@Param('id') id: string) {
    return this.taskService.getTaskDetail(id);
  }

  @Get('/:id/frames')
  public async getFrames(@Param('id') id: string) {
    return {
      items: await this.taskService.listFrames(id),
    };
  }

  @Get('/:id/report')
  public getReport(@Param('id') id: string) {
    return this.taskService.getTaskDetail(id);
  }

  @Post('/:id/retry')
  public retry(@Param('id') id: string) {
    return this.taskService.retryTask(id);
  }

  @Post('/:id/review')
  public review(@Param('id') id: string, @Body() body: ReviewTaskRequest) {
    return this.taskService.reviewTask(id, body);
  }
}
