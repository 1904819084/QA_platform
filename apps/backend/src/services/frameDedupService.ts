import { Injectable } from '@gulux/gulux';
import crypto from 'node:crypto';
import { readFile } from 'node:fs/promises';
import type { ExtractedFrameFile } from '../types/media';

@Injectable()
export default class FrameDedupService {
  // 帧去重
  public async dedup(frames: ExtractedFrameFile[]) {
    const seen = new Set<string>();
    const result: Array<ExtractedFrameFile & { phash: string }> = [];
    for (const frame of frames) {
      const phash = crypto
        .createHash('sha1')
        .update(await readFile(frame.path))
        .digest('hex');
      if (seen.has(phash)) {
        continue;
      }
      seen.add(phash);
      result.push({ ...frame, phash });
    }
    return result.slice(0, 60);
  }
}
