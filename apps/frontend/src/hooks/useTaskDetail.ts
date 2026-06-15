import { useRequest } from 'ahooks';
import { getTaskDetail } from '../api/tasks';

export function useTaskDetail(taskId: string) {
  return useRequest(() => getTaskDetail(taskId), {
    ready: Boolean(taskId),
    pollingInterval: 3000,
    pollingWhenHidden: false,
    pollingErrorRetryCount: 3,
    refreshOnWindowFocus: true,
  });
}
