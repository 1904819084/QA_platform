import type {
  ExtractedFrameDTO,
  FinalResultSource,
  InspectionFindingDTO,
  InspectionResult,
  InspectionTaskDTO,
  MediaType,
  TaskStatus,
} from '@qa-platform/shared';

export type TaskRow = {
  id: string;
  media_type: MediaType;
  status: TaskStatus;
  original_filename: string;
  original_path: string;
  thumbnail_path: string | null;
  duration_ms: number | null;
  width: number | null;
  height: number | null;
  machine_result: InspectionResult | null;
  final_result: InspectionResult | null;
  final_result_source: FinalResultSource;
  cv_result_json: Record<string, unknown> | null;
  model_result_json: Record<string, unknown> | null;
  final_result_json: Record<string, unknown> | null;
  error_message: string | null;
  created_at: Date;
  updated_at: Date;
};

export type FrameRow = {
  id: string;
  task_id: string;
  frame_type: ExtractedFrameDTO['frameType'];
  timestamp_ms: number;
  path: string;
  phash: string | null;
  ssim_group: string | null;
  cv_result_json: Record<string, unknown> | null;
  model_result_json: Record<string, unknown> | null;
  created_at: Date;
};

export type FindingRow = {
  id: string;
  task_id: string;
  frame_id: string | null;
  source: InspectionFindingDTO['source'];
  message: string;
  evidence_json: Record<string, unknown> | null;
  created_at: Date;
};

export function mapTask(row: TaskRow): InspectionTaskDTO {
  return {
    id: row.id,
    mediaType: row.media_type,
    status: row.status,
    originalFilename: row.original_filename,
    originalPath: row.original_path,
    thumbnailPath: row.thumbnail_path ?? undefined,
    durationMs: row.duration_ms ?? undefined,
    width: row.width ?? undefined,
    height: row.height ?? undefined,
    machineResult: row.machine_result ?? undefined,
    finalResult: row.final_result ?? undefined,
    finalResultSource: row.final_result_source,
    cvResult: row.cv_result_json ?? undefined,
    modelResult: row.model_result_json ?? undefined,
    finalResultJson: row.final_result_json ?? undefined,
    errorMessage: row.error_message ?? undefined,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

export function mapFrame(row: FrameRow): ExtractedFrameDTO {
  return {
    id: row.id,
    taskId: row.task_id,
    frameType: row.frame_type,
    timestampMs: row.timestamp_ms,
    path: row.path,
    phash: row.phash ?? undefined,
    ssimGroup: row.ssim_group ?? undefined,
    cvResult: row.cv_result_json ?? undefined,
    modelResult: row.model_result_json ?? undefined,
    createdAt: row.created_at.toISOString(),
  };
}

export function mapFinding(row: FindingRow): InspectionFindingDTO {
  return {
    id: row.id,
    taskId: row.task_id,
    frameId: row.frame_id ?? undefined,
    source: row.source,
    message: row.message,
    evidence: row.evidence_json ?? undefined,
    createdAt: row.created_at.toISOString(),
  };
}
