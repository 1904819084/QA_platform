import { Inject, Injectable } from '@gulux/gulux';
import { mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import { nanoid } from 'nanoid';
import FrameRepository from '../repositories/frameRepository';
import type { ExtractedFrameFile } from '../types/media';
import { storagePath, toPublicFilePath } from '../utils/filePath';
import FfmpegService from './ffmpegService';
import FrameDedupService from './frameDedupService';

@Injectable()
export default class MediaService {
  @Inject(FfmpegService)
  private readonly ffmpegService!: FfmpegService;

  @Inject(FrameDedupService)
  private readonly frameDedupService!: FrameDedupService;

  @Inject(FrameRepository)
  private readonly frameRepository!: FrameRepository;

  public async prepareVideoFrames(taskId: string, sourcePath: string) {
    const frameDir = storagePath('frames', taskId);
    await mkdir(frameDir, { recursive: true });
    await this.ffmpegService.extractSingleFrame(sourcePath, 0, path.join(frameDir, 'first.jpg'));
    await this.ffmpegService.extractSceneFrames(sourcePath, path.join(frameDir, 'change_%04d.jpg'));
    await this.ffmpegService.extractFallbackFrames(
      sourcePath,
      path.join(frameDir, 'fallback_%04d.jpg'),
    );

    const files = await readdir(frameDir);
    const frames: ExtractedFrameFile[] = files
      .filter((file) => file.endsWith('.jpg'))
      .map((file, index) => ({
        frameType: file.startsWith('first')
          ? 'first'
          : file.startsWith('change')
            ? 'change'
            : 'fallback',
        timestampMs: index * 1000,
        path: path.join(frameDir, file),
      }));

    const dedupedFrames = await this.frameDedupService.dedup(frames);
    return Promise.all(
      dedupedFrames.map((frame) =>
        this.frameRepository.createFrame({
          id: nanoid(),
          taskId,
          frameType: frame.frameType,
          timestampMs: frame.timestampMs,
          path: toPublicFilePath(frame.path),
          phash: frame.phash,
        }),
      ),
    );
  }
}
