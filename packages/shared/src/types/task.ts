import type { FinalResultSource, InspectionResult, TaskStatus } from '../constants/taskStatus';
import type { FrameType, MediaMetadataDTO, MediaType } from './media';
import type { InspectionFindingDTO } from './finding';

export interface InspectionTaskDTO extends MediaMetadataDTO {
  id: string;
  mediaType: MediaType;
  status: TaskStatus;
  originalFilename: string;
  originalPath: string;
  thumbnailPath?: string;
  machineResult?: InspectionResult;
  finalResult?: InspectionResult;
  finalResultSource: FinalResultSource;
  cvResult?: Record<string, unknown>;
  modelResult?: Record<string, unknown>;
  finalResultJson?: Record<string, unknown>;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExtractedFrameDTO {
  id: string;
  taskId: string;
  frameType: FrameType;
  timestampMs: number;
  path: string;
  phash?: string;
  ssimGroup?: string;
  cvResult?: Record<string, unknown>;
  modelResult?: Record<string, unknown>;
  createdAt: string;
}

export interface TaskDetailDTO {
  task: InspectionTaskDTO;
  frames: ExtractedFrameDTO[];
  findings: InspectionFindingDTO[];
}
