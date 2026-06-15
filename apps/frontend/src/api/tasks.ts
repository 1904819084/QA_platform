import type {
  ReviewTaskRequest,
  TaskDetailResponse,
  TaskListQuery,
  TaskListResponse,
  UploadTaskResponse,
} from '@qa-platform/shared';
import { http } from './http';

export function getTasks(params?: TaskListQuery) {
  return http.get<unknown, TaskListResponse>('/tasks', { params });
}

export function getTaskDetail(id: string) {
  return http.get<unknown, TaskDetailResponse>(`/tasks/${id}`);
}

export function uploadTask(file: File) {
  const formData = new FormData();
  formData.append('file', file);
  return http.post<unknown, UploadTaskResponse>('/tasks/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}

export function retryTask(id: string) {
  return http.post<unknown, UploadTaskResponse>(`/tasks/${id}/retry`);
}

export function reviewTask(id: string, data: ReviewTaskRequest) {
  return http.post<unknown, UploadTaskResponse>(`/tasks/${id}/review`, data);
}
