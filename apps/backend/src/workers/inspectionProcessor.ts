import { Inject, Injectable } from '@gulux/gulux';
import { FINAL_RESULT_SOURCE, INSPECTION_RESULT, TASK_STATUS } from '@qa-platform/shared';
import { nanoid } from 'nanoid';
import FindingRepository from '../repositories/findingRepository';
import FrameRepository from '../repositories/frameRepository';
import TaskRepository from '../repositories/taskRepository';
import { fromPublicFilePath } from '../utils/filePath';
import { logger } from '../utils/logger';
import CvService from '../services/cvService';
import FornaxService from '../services/fornaxService';
import MediaService from '../services/mediaService';
import RuleService from '../services/ruleService';

@Injectable()
export default class InspectionProcessor {
  @Inject(TaskRepository)
  private readonly taskRepository!: TaskRepository;

  @Inject(FrameRepository)
  private readonly frameRepository!: FrameRepository;

  @Inject(FindingRepository)
  private readonly findingRepository!: FindingRepository;

  @Inject(MediaService)
  private readonly mediaService!: MediaService;

  @Inject(CvService)
  private readonly cvService!: CvService;

  @Inject(FornaxService)
  private readonly fornaxService!: FornaxService;

  @Inject(RuleService)
  private readonly ruleService!: RuleService;

  public async process(taskId: string) {
    const task = await this.taskRepository.getTaskById(taskId);
    if (!task) {
      logger.warn('Inspection task not found', taskId);
      return;
    }

    await this.taskRepository.updateStatus(taskId, TASK_STATUS.Processing);
    const frames =
      task.mediaType === 'video'
        ? await this.mediaService.prepareVideoFrames(taskId, fromPublicFilePath(task.originalPath))
        : [
            await this.frameRepository.createFrame({
              id: nanoid(),
              taskId,
              frameType: 'first',
              timestampMs: 0,
              path: task.originalPath,
            }),
          ];

    const cvFindings = [];
    for (const frame of frames) {
      const cvResult = await this.cvService.checkImage(fromPublicFilePath(frame.path));
      await this.frameRepository.updateCvResult(frame.id, {
        findings: cvResult.findings,
        summary: cvResult.summary,
      });
      for (const finding of cvResult.findings) {
        cvFindings.push(
          await this.findingRepository.createFinding({
            taskId,
            frameId: frame.id,
            source: 'cv',
            finding,
          }),
        );
      }
      if (!cvResult.passed) {
        await this.taskRepository.updateStatus(taskId, TASK_STATUS.Completed, {
          machineResult: INSPECTION_RESULT.Failed,
          finalResult: INSPECTION_RESULT.Failed,
          finalResultSource: FINAL_RESULT_SOURCE.Machine,
          cvResult: { findings: cvResult.findings, summary: cvResult.summary },
          finalResultJson: {
            source: 'cv',
            summary: cvResult.summary,
          },
        });
        return;
      }
    }

    await this.taskRepository.updateStatus(taskId, TASK_STATUS.Processing, {
      cvResult: { findings: cvFindings, summary: 'CV precheck passed' },
    });
    const modelResult = await this.fornaxService.checkImages(
      frames.map((frame) => fromPublicFilePath(frame.path)),
    );
    const finalStatus = this.ruleService.decideFromModelResult(modelResult);
    for (const finding of modelResult.findings) {
      await this.findingRepository.createFinding({
        taskId,
        frameId: finding.frameId,
        source: 'fornax',
        finding,
      });
    }
    await this.taskRepository.updateStatus(taskId, TASK_STATUS.Completed, {
      machineResult: finalStatus,
      finalResult: finalStatus,
      finalResultSource: FINAL_RESULT_SOURCE.Machine,
      modelResult: { ...modelResult },
      finalResultJson: {
        source: 'fornax',
        result: finalStatus,
        summary: modelResult.summary,
      },
    });
  }
}
