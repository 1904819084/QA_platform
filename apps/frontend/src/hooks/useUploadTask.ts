import { useRequest } from 'ahooks';
import { uploadTask } from '../api/tasks';

export function useUploadTask() {
  return useRequest(uploadTask, {
    manual: true,
  });
}
