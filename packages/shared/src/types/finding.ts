export type FindingSource = 'cv' | 'fornax';

export interface InspectionFindingDTO {
  id: string;
  taskId: string;
  frameId?: string;
  source: FindingSource;
  message: string;
  evidence?: Record<string, unknown>;
  createdAt: string;
}
