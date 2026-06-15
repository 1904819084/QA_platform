import { Inject, Injectable } from '@gulux/gulux';
import { TASK_STATUS, type MediaType } from '@qa-platform/shared';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { nanoid } from 'nanoid';
import TaskRepository from '../repositories/taskRepository';
import OutboxRepository from '../repositories/outboxRepository';
import PostgresRepository from '../repositories/postgres';
import { OUTBOX_EVENT_TYPE } from '../types/outbox';
import { AppError } from '../utils/appError';
import { storagePath, toPublicFilePath } from '../utils/filePath';

type FormidableFile = {
  filepath?: string;
  path?: string;
  originalFilename?: string | null;
  name?: string | null;
  mimetype?: string | null;
  type?: string | null;
};

type UploadedFiles = Record<string, FormidableFile | FormidableFile[] | undefined> | undefined;

function firstFile(files: UploadedFiles) {
  const file = files?.file;
  return Array.isArray(file) ? file[0] : file;
}

function detectMediaType(mimeType: string | undefined, filename: string): MediaType {
  if (mimeType?.startsWith('video/') || /\.(mp4|mov|webm)$/i.test(filename)) {
    return 'video';
  }
  if (mimeType?.startsWith('image/') || /\.(jpg|jpeg|png|webp)$/i.test(filename)) {
    return 'image';
  }
  throw new AppError('unsupported_media_type', 400, 'Only image and video uploads are supported');
}

@Injectable()
export default class UploadService {
  public constructor(
    @Inject(TaskRepository)
    private readonly taskRepository: TaskRepository,
    @Inject(OutboxRepository)
    private readonly outboxRepository: OutboxRepository,
    @Inject(PostgresRepository)
    private readonly postgres: PostgresRepository,
  ) {}

  public async createUploadTask(files: UploadedFiles) {
    const uploadedFile = firstFile(files);
    const temporaryFilePath = uploadedFile?.filepath ?? uploadedFile?.path;
    const originalFilename = uploadedFile?.originalFilename ?? uploadedFile?.name;
    if (!uploadedFile || !temporaryFilePath || !originalFilename) {
      throw new AppError('missing_uploaded_file', 400, 'file is required');
    }

    const mediaType = detectMediaType(
      uploadedFile.mimetype ?? uploadedFile.type ?? undefined,
      originalFilename,
    );
    const taskId = nanoid();
    const targetDir = storagePath('uploads', mediaType === 'image' ? 'images' : 'videos', taskId);
    await mkdir(targetDir, { recursive: true });
    const extension = path.extname(originalFilename) || (mediaType === 'image' ? '.jpg' : '.mp4');
    const targetPath = path.join(
      targetDir,
      mediaType === 'image' ? `original${extension}` : `source${extension}`,
    );
    await writeFile(targetPath, await readFile(temporaryFilePath));

    const task = await this.postgres.transaction(async (client) => {
      const createdTask = await this.taskRepository.createTask(
        {
          id: taskId,
          mediaType,
          originalFilename,
          originalPath: toPublicFilePath(targetPath),
        },
        client,
      );
      const queuedTask = await this.taskRepository.updateStatus(
        createdTask.id,
        TASK_STATUS.Queued,
        {},
        client,
      );
      await this.outboxRepository.createEvent(
        {
          eventType: OUTBOX_EVENT_TYPE.InspectionTaskQueued,
          aggregateType: 'inspection_task',
          aggregateId: queuedTask.id,
          payload: { taskId: queuedTask.id },
        },
        client,
      );
      return queuedTask;
    });

    return this.taskRepository.getTaskById(task.id);
  }
}
