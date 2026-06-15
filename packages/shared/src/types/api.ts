import type { InspectionResult, TaskStatus } from '../constants/taskStatus';
import type { InspectionFindingDTO } from './finding';
import type { ExtractedFrameDTO, InspectionTaskDTO, TaskDetailDTO } from './task';

export interface TaskListQuery {
  status?: TaskStatus;
  finalResult?: InspectionResult;
  mediaType?: 'image' | 'video';
}

export interface TaskListResponse {
  items: InspectionTaskDTO[];
}

export type TaskDetailResponse = TaskDetailDTO;

export interface FramesResponse {
  items: ExtractedFrameDTO[];
}

export interface FindingsResponse {
  items: InspectionFindingDTO[];
}

export interface UploadTaskResponse {
  task: InspectionTaskDTO;
}

export interface ReviewTaskRequest {
  result: InspectionResult;
  cqcAnnotation?: Record<string, unknown>;
}

export interface CvFindingPayload {
  message: string;
  evidence?: Record<string, unknown>;
}
