import { Injectable } from '@gulux/gulux';
import type { VideoMetadata } from '../types/media';

async function execa(command: string, args: string[]) {
  const { execa: run } = await import('execa');
  return run(command, args);
}

@Injectable()
export default class FfmpegService {
  // 提取视频元数据
  public async probe(inputPath: string): Promise<VideoMetadata> {
    const result = await execa('ffprobe', [
      '-v',
      'error',
      '-show_entries',
      'format=duration:stream=width,height',
      '-of',
      'json',
      inputPath,
    ]);
    const parsed = JSON.parse(result.stdout) as {
      format?: { duration?: string };
      streams?: Array<{ width?: number; height?: number }>;
    };
    const videoStream = parsed.streams?.find((stream) => stream.width && stream.height);
    return {
      durationMs: parsed.format?.duration
        ? Math.round(Number(parsed.format.duration) * 1000)
        : undefined,
      width: videoStream?.width,
      height: videoStream?.height,
    };
  }

  // 提取画面变化帧
  public async extractSceneFrames(inputPath: string, outputPattern: string) {
    await execa('ffmpeg', [
      '-y',
      '-i',
      inputPath,
      '-vf',
      "select='gt(scene,0.25)'",
      '-vsync',
      'vfr',
      outputPattern,
    ]);
  }

  // 提取指定时间戳的单帧
  public async extractSingleFrame(inputPath: string, timestampMs: number, outputPath: string) {
    await execa('ffmpeg', [
      '-y',
      '-ss',
      (timestampMs / 1000).toFixed(3),
      '-i',
      inputPath,
      '-frames:v',
      '1',
      outputPath,
    ]);
  }

  // 按25%间隔间隔抽取兜底帧
  public async extractFallbackFrames(inputPath: string, outputPattern: string) {
    await execa('ffmpeg', ['-y', '-i', inputPath, '-vf', 'fps=1/2', outputPattern]);
  }
}
