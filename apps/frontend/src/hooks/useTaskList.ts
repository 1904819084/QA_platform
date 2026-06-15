import { useRequest } from 'ahooks';
import type { TaskListQuery } from '@qa-platform/shared';
import { getTasks } from '../api/tasks';

export function useTaskList(params: TaskListQuery) {
  return useRequest(() => getTasks(params), {
    refreshDeps: [params.status, params.finalResult, params.mediaType],
  });
}
