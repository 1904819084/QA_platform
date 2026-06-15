import { useRequest } from 'ahooks';
import type { ReviewTaskRequest } from '@qa-platform/shared';
import { reviewTask } from '../api/tasks';

export function useTaskReview(taskId: string) {
  return useRequest((data: ReviewTaskRequest) => reviewTask(taskId, data), {
    manual: true,
  });
}
