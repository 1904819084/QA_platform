import { Container } from '@gulux/gulux';
import FloatingProductDetector from '../detectors/floatingProductDetector';
import HandAnomalyDetector from '../detectors/handAnomalyDetector';
import HeterochromiaDetector from '../detectors/heterochromiaDetector';
import FindingRepository from '../repositories/findingRepository';
import FrameRepository from '../repositories/frameRepository';
import PostgresRepository from '../repositories/postgres';
import ReviewActionRepository from '../repositories/reviewActionRepository';
import TaskRepository from '../repositories/taskRepository';
import CvService from '../services/cvService';
import FfmpegService from '../services/ffmpegService';
import FornaxService from '../services/fornaxService';
import FrameDedupService from '../services/frameDedupService';
import MediaService from '../services/mediaService';
import RuleService from '../services/ruleService';
import InspectionProcessor from './inspectionProcessor';

export function createInspectionWorkerContainer() {
  const container = new Container('inspection-worker');

  container.set({ type: PostgresRepository });
  container.set({ type: TaskRepository });
  container.set({ type: FrameRepository });
  container.set({ type: FindingRepository });
  container.set({ type: ReviewActionRepository });
  container.set({ type: FfmpegService });
  container.set({ type: FrameDedupService });
  container.set({ type: MediaService });
  container.set({ type: HandAnomalyDetector });
  container.set({ type: HeterochromiaDetector });
  container.set({ type: FloatingProductDetector });
  container.set({ type: CvService });
  container.set({ type: FornaxService });
  container.set({ type: RuleService });
  container.set({ type: InspectionProcessor });

  return container;
}
