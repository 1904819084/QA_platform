import { Injectable } from '@gulux/gulux';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fromPublicFilePath } from '../utils/filePath';

@Injectable()
export default class FileService {
  public async readPublicFile(relativePath: string) {
    const fullPath = fromPublicFilePath(relativePath);
    return {
      buffer: await readFile(fullPath),
      mimeType: guessMimeType(fullPath),
    };
  }
}

function guessMimeType(filePath: string) {
  const extension = path.extname(filePath).toLowerCase();
  if (extension === '.jpg' || extension === '.jpeg') return 'image/jpeg';
  if (extension === '.png') return 'image/png';
  if (extension === '.webp') return 'image/webp';
  if (extension === '.mp4') return 'video/mp4';
  if (extension === '.mov') return 'video/quicktime';
  return 'application/octet-stream';
}
